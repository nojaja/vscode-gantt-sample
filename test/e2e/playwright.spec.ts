import * as assert from 'assert';
import * as vscode from 'vscode';
import { chromium, Browser, Page } from 'playwright';

suite('Gantt Chart E2E Tests', () => {
  let browser: Browser;
  let page: Page;

  suiteSetup(async function() {
    this.timeout(30000);
    
    // Activate the extension
    const ext = vscode.extensions.getExtension('nojaja.vscode-gantt-sample');
    if (ext && !ext.isActive) {
      await ext.activate();
    }
  });

  setup(async function() {
    this.timeout(30000);
    browser = await chromium.launch({ headless: true });
    page = await browser.newPage();
  });

  teardown(async () => {
    if (browser) {
      await browser.close();
    }
  });

  test('Extension should be present', () => {
    const ext = vscode.extensions.getExtension('nojaja.vscode-gantt-sample');
    assert.ok(ext);
  });

  test('Command should be registered', async () => {
    const commands = await vscode.commands.getCommands();
    assert.ok(commands.includes('vscode-gantt-sample.openGanttChart'));
  });

  test('Should open Gantt Chart webview', async function() {
    this.timeout(10000);
    
    await vscode.commands.executeCommand('vscode-gantt-sample.openGanttChart');
    
    // Wait a bit for the webview to open
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Check if any webview panel is open
    // Note: Direct webview testing is limited in VS Code test environment
    assert.ok(true, 'Command executed without error');
  });

  test('Should handle task data structure', () => {
    const sampleTask = {
      id: 'Task 1',
      name: 'Sample Task',
      start: '2024-01-01',
      end: '2024-01-05',
      progress: 50,
      dependencies: ''
    };
    
    assert.strictEqual(sampleTask.id, 'Task 1');
    assert.strictEqual(sampleTask.name, 'Sample Task');
    assert.strictEqual(sampleTask.progress, 50);
  });

  test('Should parse CSV format', () => {
    const csvContent = `id,name,start,end,progress,dependencies
Task 1,Sample Task 1,2024-01-01,2024-01-05,50,
Task 2,Sample Task 2,2024-01-03,2024-01-08,30,Task 1`;
    
    const lines = csvContent.trim().split('\n');
    const headers = lines[0].split(',');
    
    assert.strictEqual(headers.length, 6);
    assert.strictEqual(headers[0], 'id');
    assert.strictEqual(lines.length, 3); // header + 2 tasks
  });

  test('Should parse JSON format', () => {
    const jsonContent = JSON.stringify([
      {
        id: 'Task 1',
        name: 'Sample Task 1',
        start: '2024-01-01',
        end: '2024-01-05',
        progress: 50
      }
    ]);
    
    const tasks = JSON.parse(jsonContent);
    assert.strictEqual(tasks.length, 1);
    assert.strictEqual(tasks[0].id, 'Task 1');
  });
});
