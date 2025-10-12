import * as vscode from 'vscode';
import * as fs from 'fs';

/**
 * 処理名: 拡張機能のアクティベート
 * 処理概要: VS Code拡張が有効化された際に呼ばれる初期化処理。コマンドの登録を行い、
 *          コマンド実行時にガントチャートのパネルを表示するハンドラを紐付ける。
 * 実装理由: ユーザがコマンドパレットからガントチャートを開けるようにするため。拡張の
 *          ライフサイクルに合わせてコマンドを登録し、不要になったら購読を破棄する必要がある。
 * @param {vscode.ExtensionContext} context - 拡張の実行コンテキスト
 * @returns {void}
 */
export function activate(context: vscode.ExtensionContext) {
  // コマンド登録: ユーザ操作でガントチャートを開くためのイベントハンドラを登録する
  const disposable = vscode.commands.registerCommand('vscode-gantt-sample.openGanttChart', () => {
    GanttPanel.createOrShow(context.extensionUri);
  });

  // サブスクリプションに登録して、拡張が無効化された際にクリーンアップできるようにする
  context.subscriptions.push(disposable);
}

/**
 * 処理名: 拡張機能のディアクティベート
 * 処理概要: 拡張が無効化される際に呼ばれる後処理（現在は特になし）。
 * 実装理由: 将来的なリソース解放や状態保存のフックとして用意しておくための空実装。
 * @returns {void}
 */
export function deactivate() {
  // Extension cleanup
}

/**
 * 処理名: GanttPanel クラス
 * 処理概要: WebviewPanel の管理、HTMLの生成、Webviewとのメッセージ送受信、およびリソースの破棄を担当するクラス。
 * 実装理由: Webview のライフサイクルを監視し、拡張機能とUI間の通信橋渡しを集中管理するため。
 */
class GanttPanel {
  public static currentPanel: GanttPanel | undefined;
  private readonly _panel: vscode.WebviewPanel;
  private readonly _extensionUri: vscode.Uri;
  private _disposables: vscode.Disposable[] = [];

  /**
   * 処理名: GanttPanel の生成または既存パネルの表示
   * 処理概要: 既にパネルが存在する場合はそれを表示し、存在しない場合は新規作成する。
   * 実装理由: ユーザが複数のパネルを誤って生成しないよう単一インスタンスを管理するため
   * @param {vscode.Uri} extensionUri - 拡張機能のURI（アセット解決用）
   * @returns {void}
   */
  public static createOrShow(extensionUri: vscode.Uri) {
    const column = vscode.window.activeTextEditor
      ? vscode.window.activeTextEditor.viewColumn
      : undefined;

    // 既にパネルが開かれている場合はそれを前面に出す
    if (GanttPanel.currentPanel) {
      GanttPanel.currentPanel._panel.reveal(column);
      return;
    }

  // 新規 WebviewPanel を作成してガントチャート用のUIを表示する
  const panel = vscode.window.createWebviewPanel(
      'ganttChart',
      'Gantt Chart',
      column || vscode.ViewColumn.One,
      {
        enableScripts: true,
        localResourceRoots: [
          vscode.Uri.joinPath(extensionUri, 'dist', 'webview')
        ],
        retainContextWhenHidden: true
      }
    );

    // GanttPanel インスタンスを保持して、複数作成を防ぐ
    GanttPanel.currentPanel = new GanttPanel(panel, extensionUri);
  }

  /**
   * 処理名: GanttPanel コンストラクタ
   * 処理概要: WebviewPanel を初期化し、HTMLを設定、メッセージ受信や破棄イベントのハンドラを登録する。
   * 実装理由: Webview と拡張の橋渡しを行い、UI側からの操作（ファイル読み込みやタスク更新）を受け取るため。
   * @param {vscode.WebviewPanel} panel - 作成されたWebviewPanel
   * @param {vscode.Uri} extensionUri - 拡張機能のURI
   * @returns {void}
   */
  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
    this._panel = panel;
    this._extensionUri = extensionUri;

    this._update();

    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

    this._panel.webview.onDidReceiveMessage(
      message => {
        // メッセージ種別ごとに処理を分岐
        switch (message.type) {
          case 'updateTask':
            // 処理概要: UI側でタスクが更新された際に、情報をユーザへ通知する
            // 実装理由: ユーザに更新結果を分かりやすく通知するため
            vscode.window.showInformationMessage(
              `Task updated: ${JSON.stringify(message.payload)}`
            );
            break;
          case 'loadFile':
            // 処理概要: UIから読み込み要求を受け取り、ファイルダイアログを開くハンドラへ委譲する
            // 実装理由: 拡張側がファイルシステムアクセスを行うため、UIからの要求を受けて読み込み処理を開始する
            this._handleLoadFile(message.payload);
            break;
        }
      },
      null,
      this._disposables
    );
  }

  /**
   * 処理名: ファイル読み込みハンドラ
   * 処理概要: ユーザにファイル選択ダイアログを提示し、選択されたファイルを読み込んでWebviewへ送信する。
   * 実装理由: Webview側は直接ファイルシステムへアクセスできないため、拡張側でファイル読み取りを行う必要がある。
   * @param {string} fileType - 読み込むファイルの種類('json'|'csv')
   * @returns {Promise<void>} - 非同期で完了を待つ
   */
  private async _handleLoadFile(fileType: string) {
    const options: vscode.OpenDialogOptions = {
      canSelectMany: false,
      openLabel: 'Open',
      // 処理概要: ファイルタイプに応じたフィルタを設定する
      // 実装理由: ユーザが意図した形式のみを選択できるようにするため
      filters: fileType === 'json' 
        ? { 'json': ['json'] }
        : { 'csv': ['csv'] }
    };

    const fileUri = await vscode.window.showOpenDialog(options);
    if (fileUri && fileUri[0]) {
      try {
        // 選択されたファイルの内容を読み込み、Webviewへ送信する
        // 実装理由: UI側でファイルの内容を表示・解析する必要があるため、拡張側がファイル読み取りを行う
        const content = fs.readFileSync(fileUri[0].fsPath, 'utf8');
        this._panel.webview.postMessage({
          type: 'fileLoaded',
          payload: {
            fileType,
            content
          }
        });
      } catch (error) {
        // エラー時はユーザにエラーメッセージを表示する
        // 実装理由: ファイル読み込みが失敗したことをユーザへ通知し、原因調査を促すため
        vscode.window.showErrorMessage(`Failed to load file: ${error}`);
      }
    }
  }

  /**
   * 処理名: パネル破棄処理
   * 処理概要: 保持しているサブスクリプションやWebviewを破棄してリソースを解放する。
   * 実装理由: エクステンションのライフサイクルに応じて確実にリソースを解放しメモリリークを防ぐため。
   * @returns {void}
   */
  public dispose() {
    GanttPanel.currentPanel = undefined;

    this._panel.dispose();

    // サブスクリプションをすべて破棄する
    while (this._disposables.length) {
      const x = this._disposables.pop();
      if (x) {
        x.dispose();
      }
    }
  }

  /**
   * 処理名: Webview更新処理
   * 処理概要: WebviewのHTMLを再設定して表示内容を更新する。
   * 実装理由: パネル表示時や必要に応じて最新のHTMLを反映するため。
   * @returns {void}
   */
  private _update() {
    const webview = this._panel.webview;
    this._panel.webview.html = this._getHtmlForWebview(webview);
  }

  /**
   * 処理名: Webview用HTML生成
   * 処理概要: バンドルされたスクリプト・スタイルのURIを埋め込み、Webviewで読み込むHTML文字列を生成する。
   * 実装理由: Webviewに表示するUIのエントリポイントとなるHTMLを動的に生成するため。
   * @param {vscode.Webview} webview - 対象のWebview
   * @returns {string} HTML文字列
   */
  private _getHtmlForWebview(webview: vscode.Webview) {
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview', 'main.js')
    );
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview', 'main.css')
    );

  // 処理概要: スクリプト用のnonceを生成してContent Security Policyに埋め込み、スクリプト実行を制限する
  // 実装理由: Webview内での任意スクリプト実行を防ぎ、セキュリティを確保するため
  const nonce = getNonce();

    return `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link href="${styleUri}" rel="stylesheet">
      <title>Gantt Chart</title>
    </head>
    <body>
      <div id="app"></div>
      <script nonce="${nonce}" src="${scriptUri}"></script>
    </body>
    </html>`;
  }
}

/**
 * 処理名: nonce 生成ユーティリティ
 * 処理概要: スクリプト用のランダムな32文字の文字列を生成して返す。
 * 実装理由: CSPで許可するスクリプトを限定するために、nonceを付与する必要がある。
 * @returns {string} 生成されたnonce文字列
 */
function getNonce() {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}
