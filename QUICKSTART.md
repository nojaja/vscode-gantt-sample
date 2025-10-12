# Quick Start Guide

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/nojaja/vscode-gantt-sample.git
   cd vscode-gantt-sample
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the extension:
   ```bash
   npm run build
   ```

## Running the Extension

### Option 1: Development Mode (Recommended for Testing)

1. Open the project in VS Code
2. Press `F5` to launch the Extension Development Host
3. In the new window, press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
4. Type "Open Gantt Chart" and press Enter
5. The Gantt Chart viewer will open

### Option 2: Package and Install

1. Install vsce:
   ```bash
   npm install -g @vscode/vsce
   ```

2. Package the extension:
   ```bash
   vsce package
   ```

3. Install the generated `.vsix` file:
   - In VS Code, go to Extensions view (`Ctrl+Shift+X`)
   - Click the `...` menu at the top
   - Select "Install from VSIX..."
   - Choose the generated `.vsix` file

## Using the Gantt Chart

### Initial View
When you open the Gantt Chart, you'll see sample tasks displayed automatically.

### Loading Data

#### JSON Format
1. Click the "Load JSON" button
2. Select a JSON file with the following format:
   ```json
   [
     {
       "id": "Task 1",
       "name": "Task Name",
       "start": "2024-01-01",
       "end": "2024-01-10",
       "progress": 50,
       "dependencies": ""
     }
   ]
   ```

#### CSV Format
1. Click the "Load CSV" button
2. Select a CSV file with the following format:
   ```csv
   id,name,start,end,progress,dependencies
   Task 1,Task Name,2024-01-01,2024-01-10,50,
   ```

Sample files are provided in the `examples/` directory.

### Interacting with Tasks

- **Drag to change dates**: Click and drag a task bar to change its start and end dates
- **Change view mode**: Use the dropdown to switch between Day, Week, and Month views
- **View dependencies**: Task dependencies are shown as arrows connecting related tasks

### Understanding the Feedback

When you drag a task to change its dates, you'll see a VS Code notification showing:
- Task ID
- Task Name
- New Start Date
- New End Date

## Development Workflow

### Making Changes to the Extension

1. Edit files in `src/extension.ts`
2. Compile TypeScript:
   ```bash
   npm run compile
   ```
3. Reload the Extension Development Host (`Ctrl+R` or `Cmd+R`)

### Making Changes to the Webview

1. Edit files in `src/webview/src/`
2. Build the webview:
   ```bash
   npm run build:webview
   ```
3. Close and reopen the Gantt Chart in the Extension Development Host

### Running Tests

```bash
npm run test:e2e
```

Note: On Linux, tests will run with xvfb automatically in CI. For local testing, you may need to install xvfb:
```bash
sudo apt-get install xvfb
xvfb-run -a npm run test:e2e
```

### Linting

```bash
npm run lint
```

## Troubleshooting

### Extension doesn't activate
- Make sure you've run `npm run build`
- Check the Developer Tools console for errors (Help > Toggle Developer Tools)

### Gantt chart doesn't render
- Check that `dist/webview/main.js` exists
- Run `npm run build:webview` to rebuild
- Check the Webview Developer Tools (right-click in the webview and select "Inspect")

### Build fails
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Make sure you have Node.js 16 or higher

### Tests fail
- Make sure VS Code is not already running
- On Linux, ensure xvfb is installed
- Check that all dependencies are installed

## Publishing

### To VS Code Marketplace

1. Get a Personal Access Token from Azure DevOps
2. Set up your publisher on the VS Code Marketplace
3. Create a `.env` file with:
   ```
   VSCE_TOKEN=your_token_here
   ```
4. Publish:
   ```bash
   vsce publish
   ```

### Using GitHub Actions

The CI/CD pipeline will automatically publish when you push a tag:

```bash
git tag v0.0.1
git push origin v0.0.1
```

Make sure you've set the `VSCE_TOKEN` secret in your GitHub repository settings.

## Additional Resources

- [README.md](README.md) - General documentation
- [IMPLEMENTATION.md](IMPLEMENTATION.md) - Implementation details
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture
- [VS Code Extension API](https://code.visualstudio.com/api)
- [Vue 3 Documentation](https://vuejs.org/)
- [Frappe Gantt Documentation](https://frappe.io/gantt)
