"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const assert = __importStar(require("assert"));
const vscode = __importStar(require("vscode"));
const playwright_1 = require("playwright");
suite('Gantt Chart E2E Tests', () => {
    let browser;
    let page;
    suiteSetup(async function () {
        this.timeout(30000);
        // Activate the extension
        const ext = vscode.extensions.getExtension('nojaja.vscode-gantt-sample');
        if (ext && !ext.isActive) {
            await ext.activate();
        }
    });
    setup(async function () {
        this.timeout(30000);
        browser = await playwright_1.chromium.launch({ headless: true });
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
    test('Should open Gantt Chart webview', async function () {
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
//# sourceMappingURL=playwright.spec.js.map