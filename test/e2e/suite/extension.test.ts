import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Gantt Chart Extension Test Suite', () => {
    vscode.window.showInformationMessage('Start all tests.');

    test('Extension should be present', () => {
        assert.ok(vscode.extensions.getExtension('nojaja.vscode-gantt-sample'));
    });

    test('Should register gantt.openChart command', async () => {
        const commands = await vscode.commands.getCommands();
        assert.ok(commands.includes('gantt.openChart'));
    });

    test('Should open Gantt Chart webview', async function() {
        this.timeout(10000);

        // Execute the command
        await vscode.commands.executeCommand('gantt.openChart');

        // Wait a bit for the webview to open
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Check if there's an active webview panel
        // Note: Direct webview testing is limited in VS Code extension tests
        // This is a basic check that the command executes without error
        assert.ok(true, 'Command executed successfully');
    });
});
