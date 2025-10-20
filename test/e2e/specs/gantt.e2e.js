const assert = require('assert');
const vscode = require('vscode');

describe('Gantt E2E (JS)', function () {
  this.timeout(60_000);

  it('activates extension and executes open command', async () => {
    const ext = vscode.extensions.getExtension('vscode-gantt-extension');
    assert.ok(ext, '拡張が存在するはず');

    await ext.activate();
    assert.ok(ext.isActive, '拡張は有効化されるはず');

    await vscode.commands.executeCommand('gantt.openBoard');
  });
});
