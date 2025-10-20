import * as vscode from 'vscode';
import { GanttWebviewPanel } from './webviewProvider';
import { Storage } from './storage';

/**
 * 処理名: 拡張の有効化
 *
 * 処理概要: 拡張を有効化しコマンド登録を行う
 *
 * 実装理由: VSCode 拡張のエントリポイントとして、コマンドと WebView の初期化を行うため
 */
export function activate(context: vscode.ExtensionContext) {
    console.log('Gantt extension: activate() called');
    const storage = Storage.getInstance(context.globalState);

    context.subscriptions.push(
        vscode.commands.registerCommand('gantt.openBoard', () => {
            GanttWebviewPanel.createOrShow(context.extensionUri, storage);
        })
    );

    // E2E helper command to post message to webview
    context.subscriptions.push(
        vscode.commands.registerCommand('gantt._e2e_post', async (payload) => {
            GanttWebviewPanel.currentPanel?.postMessage(payload);
        })
    );

    // E2E helper to retrieve the last message received by the provider
    context.subscriptions.push(
        vscode.commands.registerCommand('gantt._e2e_getLast', async () => {
            return GanttWebviewPanel.currentPanel
                ? GanttWebviewPanel.currentPanel.lastMessage
                : null;
        })
    );
}

/**
 * 処理名: 拡張の無効化
 *
 * 処理概要: リソース解放
 *
 * 実装理由: deactivate フックでクリーンアップを行うため
 */
export function deactivate() {
    // 特にクリーンアップ不要
}
