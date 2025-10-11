# Development Guide

## Project Structure

```
vscode-gantt-sample/
├── src/
│   ├── extension.ts              # Extension entry point
│   └── webview/                  # Webview React application
│       ├── src/
│       │   ├── App.tsx           # Main React component with vis-timeline
│       │   ├── App.css           # Styles for the Gantt chart
│       │   ├── main.tsx          # React entry point
│       │   └── index.css         # Global styles
│       ├── index.html            # Development HTML template
│       ├── vite.config.ts        # Vite build configuration
│       └── package.json          # Webview dependencies
├── test/
│   └── e2e/                      # E2E tests
│       ├── index.ts              # Test runner
│       └── suite/
│           ├── index.ts          # Test suite loader
│           └── extension.test.ts # Extension tests
├── .vscode/
│   ├── launch.json               # Debug configurations
│   └── tasks.json                # Build tasks
├── package.json                  # Extension manifest
├── tsconfig.json                 # TypeScript config
└── gantt.json                    # Sample data file

```

## Setup

### Prerequisites

- Node.js 20.x or later
- npm 9.x or later
- VS Code 1.85.0 or later

### Installation

```bash
# Install root dependencies
npm install

# Install webview dependencies
cd src/webview
npm install
cd ../..
```

## Development

### Building

```bash
# Build everything
npm run compile

# Build only extension
npm run compile:extension

# Build only webview
npm run compile:webview
```

### Watch Mode

```bash
# Watch both extension and webview (runs in parallel)
npm run watch

# Watch only extension
npm run watch:extension

# Watch only webview  
npm run watch:webview
```

### Debugging

1. Open the project in VS Code
2. Press F5 to launch the Extension Development Host
3. In the Extension Development Host, open Command Palette (Ctrl+Shift+P)
4. Type "Open Gantt Chart" and press Enter
5. The Gantt chart webview will open

### Testing

```bash
# Run E2E tests
npm run test:e2e
```

Tests run in a headless VS Code instance and verify:
- Extension activation
- Command registration
- Webview creation

## Architecture

### Extension Host (src/extension.ts)

The extension host runs in Node.js and has access to VS Code APIs:

1. **Activation**: Extension activates when `gantt.openChart` command is invoked
2. **Command Registration**: Registers the command handler
3. **Webview Creation**: Creates a webview panel with React content
4. **Data Loading**: Reads `gantt.json` from workspace and sends to webview
5. **IPC Handling**: Receives task update messages from webview

### Webview (src/webview/src/App.tsx)

The webview runs in a sandboxed browser context:

1. **React Rendering**: Renders the UI using React
2. **Timeline Initialization**: Creates vis-timeline instance
3. **Data Reception**: Receives data from extension via message passing
4. **Event Handling**: Listens for timeline item changes (drag & drop)
5. **IPC Communication**: Sends task updates back to extension

### IPC Protocol

**Extension → Webview:**
```typescript
{
  type: 'loadData',
  data: {
    items: Array<{
      id: number,
      content: string,
      start: string,
      end: string
    }>
  }
}
```

**Webview → Extension:**
```typescript
{
  type: 'taskUpdated',
  data: {
    id: number,
    content: string,
    start: string, // ISO format
    end: string    // ISO format
  }
}

{
  type: 'ready'  // Signals webview is initialized
}
```

## Packaging

### Create VSIX Package

```bash
npm run package
```

This creates `vscode-gantt-sample-{version}.vsix` which can be:
- Installed locally: `code --install-extension vscode-gantt-sample-{version}.vsix`
- Shared with others
- Published to VS Code Marketplace

### Publishing to Marketplace

1. Get a Personal Access Token from Azure DevOps
2. Create a publisher account on the [Visual Studio Marketplace](https://marketplace.visualstudio.com/manage)
3. Update `publisher` field in `package.json`
4. Run:

```bash
# Login first time
npx vsce login <publisher-name>

# Publish
npm run publish
```

## Data Format

The extension looks for `gantt.json` in the workspace root:

```json
{
  "items": [
    {
      "id": 1,
      "content": "Task Name",
      "start": "2025-01-01",
      "end": "2025-01-05"
    }
  ]
}
```

Fields:
- `id` (number): Unique task identifier
- `content` (string): Task name/label
- `start` (string): ISO date string (YYYY-MM-DD)
- `end` (string): ISO date string (YYYY-MM-DD)

## Customization

### Styling

Webview styles use VS Code CSS variables for theming:
- `--vscode-editor-background`
- `--vscode-editor-foreground`
- `--vscode-button-background`
- `--vscode-panel-border`

See `src/webview/src/App.css` for the full list.

### Timeline Options

Edit timeline configuration in `App.tsx`:

```typescript
const options = {
  editable: {
    add: false,         // Allow adding items
    updateTime: true,   // Allow dragging items
    updateGroup: false, // Allow moving between groups
    remove: false       // Allow deleting items
  },
  margin: {
    item: 10,
    axis: 5
  },
  orientation: 'top',
  start: new Date(2025, 0, 1),
  end: new Date(2025, 0, 31)
};
```

See [vis-timeline documentation](https://visjs.github.io/vis-timeline/docs/timeline/) for all options.

## CI/CD

The project includes a GitHub Actions workflow (`.github/workflows/ci.yml`) that:

1. Installs dependencies
2. Compiles the extension
3. Runs E2E tests with Xvfb (headless display)
4. Packages the extension
5. Uploads the VSIX as an artifact

Workflow runs on:
- Push to `main` branch
- Pull requests to `main` branch

## Troubleshooting

### Webview not loading

Check:
1. Extension compiled successfully: `npm run compile`
2. Webview dist files exist: `ls src/webview/dist/assets/`
3. Browser console in Developer Tools (Help → Toggle Developer Tools)

### Timeline not rendering

Check:
1. vis-timeline CSS is loaded
2. Container has height (check CSS)
3. Data format is correct
4. Browser console for errors

### Tests failing

Check:
1. Extension compiles: `npm run compile:extension`
2. VS Code test instance can launch: `npm run test:e2e -- --verbose`
3. Display server available (Linux): Use Xvfb

## License

MIT - See LICENSE file for details.
