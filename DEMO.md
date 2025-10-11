# Extension Usage Demo

## Quick Start

1. **Install the Extension**
   ```bash
   # From source
   npm install
   cd src/webview && npm install && cd ../..
   npm run compile
   ```

2. **Open in VS Code**
   - Press F5 to launch Extension Development Host
   - Or use the "Run Extension" debug configuration

3. **Open Gantt Chart**
   - Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on macOS)
   - Type "Open Gantt Chart"
   - Press Enter

4. **Interact with the Chart**
   - Drag tasks left/right to change start/end dates
   - Check the VS Code notification showing task updates
   - View console logs in the Extension Host for IPC messages

## Sample Data

Place this content in `gantt.json` at your workspace root:

```json
{
  "items": [
    {
      "id": 1,
      "content": "Project Planning",
      "start": "2025-01-01",
      "end": "2025-01-05"
    },
    {
      "id": 2,
      "content": "Design Phase",
      "start": "2025-01-06",
      "end": "2025-01-15"
    },
    {
      "id": 3,
      "content": "Development Sprint 1",
      "start": "2025-01-16",
      "end": "2025-01-30"
    },
    {
      "id": 4,
      "content": "Development Sprint 2",
      "start": "2025-02-01",
      "end": "2025-02-15"
    },
    {
      "id": 5,
      "content": "Testing & QA",
      "start": "2025-02-16",
      "end": "2025-02-28"
    },
    {
      "id": 6,
      "content": "Deployment",
      "start": "2025-03-01",
      "end": "2025-03-05"
    }
  ]
}
```

## Expected Behavior

### When Opening the Chart
1. Extension activates
2. Webview panel opens with title "Gantt Chart"
3. Header shows "Gantt Chart" title and instructions
4. Timeline displays all tasks from gantt.json
5. Timeline automatically fits to show all data

### When Dragging a Task
1. Click and drag a task bar
2. Task moves to new position
3. VS Code shows info notification: "Task '{name}' updated: {start} to {end}"
4. Console logs show IPC message with updated dates

### Visual Features
- Tasks appear as colored bars
- Timeline shows dates on horizontal axis
- Grid lines help align dates
- Selected task is highlighted
- Styling adapts to VS Code theme (dark/light)

## Testing

Run E2E tests to verify functionality:

```bash
npm run test:e2e
```

Tests verify:
- Extension is present and activated
- Command is registered
- Webview opens without errors

## Packaging

Create installable VSIX:

```bash
npm run package
```

Install the packaged extension:

```bash
code --install-extension vscode-gantt-sample-0.0.1.vsix
```

## Screenshots

When the extension is running, you should see:

1. **Command Palette**: "Open Gantt Chart" command available
2. **Webview**: Full-width panel with Gantt timeline
3. **Timeline**: Interactive chart with task bars
4. **Notifications**: Info messages when tasks are updated

## Troubleshooting

If the chart doesn't load:
1. Check Developer Tools (Help → Toggle Developer Tools)
2. Look for console errors
3. Verify src/webview/dist/assets/ contains compiled files
4. Ensure gantt.json has valid JSON syntax

If tasks don't update:
1. Check IPC messages in Extension Host console
2. Verify event handlers are registered
3. Test with simple drag (move task 1 day)
