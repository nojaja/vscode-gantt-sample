const assert = require('assert');
const vscode = require('vscode');

describe('Gantt E2E (CJS)', function () {
  this.timeout(60_000);

  it('activates extension and executes open command', async () => {
    // locate extension by looking for registered command in package.json contributes
    const all = vscode.extensions.all || [];
    const ext = all.find((e) => {
      try {
        const contributes = e.packageJSON && e.packageJSON.contributes;
        const cmds = contributes && contributes.commands;
        return Array.isArray(cmds) && cmds.some((c) => c.command === 'gantt.openBoard');
      } catch (err) {
        return false;
      }
    });
    assert.ok(ext, '拡張が存在するはず (contributes.commands に gantt.openBoard が含まれているはず)');

    await ext.activate();
    assert.ok(ext.isActive, '拡張は有効化されるはず');

    await vscode.commands.executeCommand('gantt.openBoard');

    // send ping via extension helper
    await vscode.commands.executeCommand('gantt._e2e_post', { command: 'ping', payload: { x: 1 } });

    // give time for roundtrip
    await new Promise((r) => setTimeout(r, 500));
  });
});
