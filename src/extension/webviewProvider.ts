import * as vscode from 'vscode';
import { Storage } from './storage';

/**
 * 処理名: Gantt WebView パネル管理
 *
 * 処理概要: WebviewPanel を作成し、メッセージ通信と状態を管理する
 *
 * 実装理由: エディタ領域にガント画面を表示し、テストからも参照できるようにするため
 */
export class GanttWebviewPanel {
    public static currentPanel: GanttWebviewPanel | null = null;
    private static readonly viewType = 'gantt.board';

    public lastMessage: unknown = null;

    private constructor(
        private readonly panel: vscode.WebviewPanel,
        private readonly extensionUri: vscode.Uri,
        private readonly storage: Storage
    ) {
        this.configureWebview();
    }

    /**
     * 処理名: パネル生成／再表示
     *
     * 処理概要: 既存パネルがあれば再表示、無ければ新規に作成する
     */
    public static createOrShow(extensionUri: vscode.Uri, storage: Storage) {
        const column = vscode.window.activeTextEditor?.viewColumn ?? vscode.ViewColumn.One;

        if (GanttWebviewPanel.currentPanel) {
            GanttWebviewPanel.currentPanel.panel.reveal(column);
            return GanttWebviewPanel.currentPanel;
        }

        const panel = vscode.window.createWebviewPanel(
            GanttWebviewPanel.viewType,
            'Gantt Board',
            column,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    extensionUri,
                    vscode.Uri.joinPath(extensionUri, 'dist'),
                    vscode.Uri.joinPath(extensionUri, 'resources')
                ]
            }
        );

        GanttWebviewPanel.currentPanel = new GanttWebviewPanel(panel, extensionUri, storage);
        return GanttWebviewPanel.currentPanel;
    }

    /**
     * 処理名: メッセージ送信
     *
     * 処理概要: Webview へメッセージを転送する
     */
    public postMessage(payload: unknown) {
        this.panel.webview.postMessage(payload);
    }

    private configureWebview() {
        this.panel.iconPath = vscode.Uri.joinPath(this.extensionUri, 'resources', 'gantt.svg');
        this.panel.onDidDispose(() => this.dispose());

        const { webview } = this.panel;
        webview.html = this.getHtmlForWebview(webview);

        webview.onDidReceiveMessage(async (msg: any) => {
            this.lastMessage = msg;
            console.debug('GanttWebviewPanel received message:', msg);
            if (msg?.command === 'save') {
                await this.storage.save(msg.payload);
                webview.postMessage({ command: 'saved' });
            }
        });
    }

    private dispose() {
        GanttWebviewPanel.currentPanel = null;
    }

    private getHtmlForWebview(webview: vscode.Webview) {
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview.bundle.js'));
        const nonce = this.getNonce();
        // Allow webview.cspSource for script loading (dynamic chunks use webview.asWebviewUri)
        const csp = [
            "default-src 'none'",
            `img-src ${webview.cspSource} https: data:`,
            // Permit scripts from the webview origin and allow the inline nonce for the initial bundle
            `script-src 'nonce-${nonce}' ${webview.cspSource}`,
            // Also allow script elements explicitly (some browsers respect script-src-elem)
            `script-src-elem ${webview.cspSource} 'nonce-${nonce}'`,
            `style-src ${webview.cspSource} 'unsafe-inline'`,
            `font-src ${webview.cspSource} https: data:`
        ].join('; ');

        return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="Content-Security-Policy" content="${csp}">
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Gantt Board</title>
  </head>
  <body>
    <div id="app"></div>
    <script nonce="${nonce}" src="${scriptUri}"></script>
  </body>
</html>`;
    }

    private getNonce(): string {
        const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let text = '';
        for (let i = 0; i < 32; i += 1) {
            text += possible.charAt(Math.floor(Math.random() * possible.length));
        }
        return text;
    }
}
