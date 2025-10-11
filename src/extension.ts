import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export function activate(context: vscode.ExtensionContext) {
    console.log('Gantt Chart extension is now active!');

    const disposable = vscode.commands.registerCommand('gantt.openChart', () => {
        GanttPanel.createOrShow(context.extensionUri);
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}

class GanttPanel {
    public static currentPanel: GanttPanel | undefined;
    private static readonly viewType = 'ganttChart';
    private readonly _panel: vscode.WebviewPanel;
    private readonly _extensionUri: vscode.Uri;
    private _disposables: vscode.Disposable[] = [];

    public static createOrShow(extensionUri: vscode.Uri) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;

        if (GanttPanel.currentPanel) {
            GanttPanel.currentPanel._panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            GanttPanel.viewType,
            'Gantt Chart',
            column || vscode.ViewColumn.One,
            {
                enableScripts: true,
                localResourceRoots: [
                    vscode.Uri.joinPath(extensionUri, 'out'),
                    vscode.Uri.joinPath(extensionUri, 'src', 'webview', 'dist')
                ]
            }
        );

        GanttPanel.currentPanel = new GanttPanel(panel, extensionUri);
    }

    private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
        this._panel = panel;
        this._extensionUri = extensionUri;

        this._update();

        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

        this._panel.webview.onDidReceiveMessage(
            message => {
                switch (message.type) {
                    case 'taskUpdated':
                        this._handleTaskUpdate(message.data);
                        break;
                    case 'ready':
                        this._sendInitialData();
                        break;
                }
            },
            null,
            this._disposables
        );
    }

    private _handleTaskUpdate(data: {id: number; content: string; start: string; end: string}) {
        vscode.window.showInformationMessage(
            `Task "${data.content}" updated: ${data.start} to ${data.end}`
        );
        // Here you could write the changes back to a JSON file
        console.log('Task updated:', data);
    }

    private async _sendInitialData() {
        // Load sample data or from a file
        const sampleData = this._getSampleData();
        this._panel.webview.postMessage({
            type: 'loadData',
            data: sampleData
        });
    }

    private _getSampleData() {
        // Try to load from workspace, otherwise use sample data
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (workspaceFolders && workspaceFolders.length > 0) {
            const ganttJsonPath = path.join(workspaceFolders[0].uri.fsPath, 'gantt.json');
            if (fs.existsSync(ganttJsonPath)) {
                try {
                    const content = fs.readFileSync(ganttJsonPath, 'utf-8');
                    return JSON.parse(content);
                } catch (error) {
                    console.error('Error loading gantt.json:', error);
                }
            }
        }

        // Default sample data
        return {
            items: [
                {
                    id: 1,
                    content: 'Task 1',
                    start: '2025-01-01',
                    end: '2025-01-05'
                },
                {
                    id: 2,
                    content: 'Task 2',
                    start: '2025-01-03',
                    end: '2025-01-08'
                },
                {
                    id: 3,
                    content: 'Task 3',
                    start: '2025-01-07',
                    end: '2025-01-12'
                }
            ]
        };
    }

    public dispose() {
        GanttPanel.currentPanel = undefined;

        this._panel.dispose();

        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }

    private _update() {
        const webview = this._panel.webview;
        this._panel.title = 'Gantt Chart';
        this._panel.webview.html = this._getHtmlForWebview(webview);
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        // Get the local path to main script run in the webview
        const scriptUri = webview.asWebviewUri(
            vscode.Uri.joinPath(this._extensionUri, 'src', 'webview', 'dist', 'assets', 'index.js')
        );
        const styleUri = webview.asWebviewUri(
            vscode.Uri.joinPath(this._extensionUri, 'src', 'webview', 'dist', 'assets', 'index.css')
        );

        // Use a nonce to only allow specific scripts to be run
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
    <div id="root"></div>
    <script type="module" nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
    }
}

function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
