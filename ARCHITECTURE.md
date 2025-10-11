# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         VS Code Extension Host                       │
│                         (Node.js Process)                            │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │  src/extension.ts                                           │   │
│  │                                                              │   │
│  │  • activate()                                               │   │
│  │  • Command: 'gantt.openChart'                              │   │
│  │  • GanttPanel class                                         │   │
│  │    - createWebviewPanel()                                  │   │
│  │    - loadGanttJson()                                       │   │
│  │    - handleTaskUpdate()                                    │   │
│  │    - postMessage() to webview                              │   │
│  │    - onDidReceiveMessage() from webview                    │   │
│  └────────────────────────────────────────────────────────────┘   │
│                              ↕ IPC                                   │
│                       (postMessage API)                              │
└─────────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────────┐
│                    Webview Panel (Browser Context)                   │
│                         (Sandboxed)                                  │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │  src/webview/src/App.tsx (React Component)                 │   │
│  │                                                              │   │
│  │  • useEffect() - Initialize timeline                        │   │
│  │  • vis-timeline integration                                 │   │
│  │  • DataSet for items                                        │   │
│  │  • Timeline event handlers                                  │   │
│  │  • Message event listener                                   │   │
│  │  • vscode.postMessage()                                     │   │
│  │                                                              │   │
│  │  ┌──────────────────────────────────────────────────────┐ │   │
│  │  │  vis-timeline                                         │ │   │
│  │  │  • Render Gantt chart                                │ │   │
│  │  │  • Handle drag & drop                                │ │   │
│  │  │  • Emit 'changed' events                             │ │   │
│  │  │  • Timeline controls                                  │ │   │
│  │  └──────────────────────────────────────────────────────┘ │   │
│  └────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Extension Activation
```
User opens VS Code
        ↓
Extension activates (on command)
        ↓
Register 'gantt.openChart' command
```

### 2. Opening Gantt Chart
```
User: Ctrl+Shift+P → "Open Gantt Chart"
        ↓
Execute command handler
        ↓
Create WebviewPanel
        ↓
Load HTML with React app
        ↓
Set up message handler
```

### 3. Data Loading
```
Webview loads
        ↓
React App mounts
        ↓
Send 'ready' message to extension
        ↓
Extension receives 'ready'
        ↓
Read gantt.json from workspace
        ↓
Send 'loadData' message to webview
        ↓
Webview receives data
        ↓
Update timeline DataSet
        ↓
vis-timeline renders chart
```

### 4. Task Update Flow
```
User drags task in timeline
        ↓
vis-timeline 'changed' event
        ↓
React handler extracts new dates
        ↓
Send 'taskUpdated' message to extension
        ↓
Extension receives update
        ↓
Show VS Code notification
        ↓
(Optional) Write back to gantt.json
```

## IPC Message Protocol

### Extension → Webview

**Load Data Message**
```typescript
{
  type: 'loadData',
  data: {
    items: [
      {
        id: number,
        content: string,
        start: string,    // ISO date
        end: string       // ISO date
      },
      ...
    ]
  }
}
```

### Webview → Extension

**Ready Message**
```typescript
{
  type: 'ready'
}
```

**Task Updated Message**
```typescript
{
  type: 'taskUpdated',
  data: {
    id: number,
    content: string,
    start: string,      // ISO timestamp
    end: string         // ISO timestamp
  }
}
```

## Build Process

### Extension Build
```
src/extension.ts
        ↓
    tsc (TypeScript Compiler)
        ↓
out/extension.js
```

### Webview Build
```
src/webview/src/
  ├── main.tsx
  ├── App.tsx
  ├── App.css
  └── index.css
        ↓
    Vite (bundler)
        ↓
src/webview/dist/
  ├── index.html
  └── assets/
      ├── index.js
      └── index.css
```

### Package Build
```
Extension files + Webview dist
        ↓
    vsce package
        ↓
vscode-gantt-sample-0.0.1.vsix
```

## Testing Flow

```
npm run test:e2e
        ↓
Compile extension and webview
        ↓
@vscode/test-electron
        ↓
Download VS Code (if needed)
        ↓
Launch VS Code instance
        ↓
Run Mocha tests
  • Extension activation
  • Command registration
  • Webview creation
        ↓
Report results
```

## Development Workflow

### Watch Mode
```
Terminal 1: npm run watch:extension
  • TypeScript compiler in watch mode
  • Recompiles on file changes

Terminal 2: npm run watch:webview
  • Vite in watch mode
  • Hot reload on file changes

VS Code: Press F5
  • Launch Extension Development Host
  • Extension auto-reloads on changes
```

### Debug Workflow
```
Set breakpoints in extension.ts
        ↓
Press F5
        ↓
Extension Development Host launches
        ↓
Execute "Open Gantt Chart"
        ↓
Breakpoints hit
        ↓
Inspect variables, step through code
```

## Component Responsibilities

### Extension (extension.ts)
- Command registration
- Webview lifecycle management
- File I/O (read gantt.json)
- VS Code API interactions
- Message routing

### Webview (App.tsx)
- UI rendering
- Timeline initialization
- User interaction handling
- Data visualization
- Message passing to extension

### Timeline (vis-timeline)
- Chart rendering
- Drag & drop interaction
- Date axis rendering
- Event emission
- Visual customization

## Security Considerations

1. **Content Security Policy**
   - Scripts limited to specific sources
   - Nonce-based script execution
   - No inline scripts (except with nonce)

2. **Sandbox**
   - Webview runs in isolated context
   - No direct Node.js access
   - Communication via message passing only

3. **Data Validation**
   - Validate JSON structure
   - Type checking with TypeScript
   - Error handling for invalid data

## Performance Optimizations

1. **Build Time**
   - Vite for fast bundling (~2-3s)
   - TypeScript incremental compilation
   - Watch mode for development

2. **Runtime**
   - React efficient rendering
   - vis-timeline optimized for large datasets
   - Lazy panel creation (on command)

3. **Package Size**
   - Tree shaking with Vite
   - Minification enabled
   - ~227 KB total package size

## Extension Points

### Adding New Commands
Edit `package.json`:
```json
"contributes": {
  "commands": [
    {
      "command": "gantt.newCommand",
      "title": "New Command"
    }
  ]
}
```

Register in `extension.ts`:
```typescript
vscode.commands.registerCommand('gantt.newCommand', () => {
  // Handler
});
```

### Customizing Timeline
Edit `App.tsx`:
```typescript
const options = {
  editable: { ... },
  margin: { ... },
  // Add more options
};
```

### Extending Data Format
1. Update interface in `extension.ts`
2. Update interface in `App.tsx`
3. Modify message handlers
4. Update `gantt.json` schema
