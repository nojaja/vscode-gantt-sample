# VS Code Gantt Chart Extension - Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        VS Code Extension                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  src/extension.ts                                                │
│  ├─ activate()                                                   │
│  │  └─ Register "Open Gantt Chart" command                      │
│  │                                                               │
│  └─ GanttPanel class                                            │
│     ├─ Create Webview Panel                                     │
│     ├─ Load HTML with Vue app                                   │
│     ├─ Handle messages from Webview                             │
│     │  ├─ updateTask: Display task updates                      │
│     │  └─ loadFile: Open JSON/CSV file picker                   │
│     └─ Post messages to Webview                                 │
│        └─ fileLoaded: Send file content to Webview              │
│                                                                   │
└───────────────────────┬─────────────────────────────────────────┘
                        │
                        │ Webview API
                        │
┌───────────────────────┴─────────────────────────────────────────┐
│                         Webview (Vue 3)                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  src/webview/src/main.ts                                         │
│  └─ Mount Vue 3 app to #app                                     │
│                                                                   │
│  src/webview/src/App.vue                                         │
│  ├─ UI Components                                                │
│  │  ├─ Toolbar                                                   │
│  │  │  ├─ Load JSON button                                      │
│  │  │  ├─ Load CSV button                                       │
│  │  │  └─ View mode selector (Day/Week/Month)                   │
│  │  └─ Gantt Chart container                                    │
│  │                                                               │
│  ├─ Event Handlers                                              │
│  │  ├─ loadJSON/loadCSV → postMessage to extension             │
│  │  ├─ handleFileLoaded → Parse & update Gantt                 │
│  │  └─ changeViewMode → Update Gantt view                      │
│  │                                                               │
│  └─ Lifecycle                                                   │
│     ├─ onMounted: Initialize Gantt with sample data            │
│     └─ onBeforeUnmount: Cleanup event listeners                │
│                                                                   │
│  src/webview/src/gantt.ts                                        │
│  ├─ initGantt()                                                  │
│  │  ├─ Create Frappe Gantt instance                             │
│  │  ├─ Configure on_date_change callback                        │
│  │  │  └─ postMessage('updateTask') on drag                    │
│  │  ├─ Configure on_click callback                              │
│  │  └─ Configure on_view_change callback                        │
│  └─ updateGanttTasks()                                          │
│     └─ Refresh Gantt with new task data                         │
│                                                                   │
└───────────────────────┬─────────────────────────────────────────┘
                        │
                        │ Frappe Gantt API
                        │
┌───────────────────────┴─────────────────────────────────────────┐
│                      Frappe Gantt Library                        │
├─────────────────────────────────────────────────────────────────┤
│  ├─ Render Gantt chart SVG                                      │
│  ├─ Handle drag interactions                                    │
│  ├─ Fire events (on_date_change, on_click, on_view_change)     │
│  └─ Provide view modes (Day, Week, Month)                      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                          Build Pipeline                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  TypeScript Compiler (tsc)                                       │
│  ├─ src/extension.ts → out/extension.js                         │
│  └─ test/**/*.ts → out/test/**/*.js                             │
│                                                                   │
│  Webpack (webpack.webview.config.js)                             │
│  ├─ src/webview/src/main.ts (entry)                             │
│  ├─ vue-loader: Process .vue files                              │
│  ├─ ts-loader: Compile TypeScript                               │
│  ├─ sass-loader: Compile SCSS                                   │
│  └─ Output: dist/webview/main.js (bundled)                      │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                       Test Infrastructure                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  test/e2e/index.ts                                               │
│  └─ @vscode/test-electron runner                                │
│     └─ Launch VS Code with extension                            │
│                                                                   │
│  test/e2e/playwright.spec.ts                                     │
│  ├─ Test: Extension is present                                  │
│  ├─ Test: Command is registered                                 │
│  ├─ Test: Webview opens                                         │
│  ├─ Test: Task data structure                                   │
│  ├─ Test: CSV parsing                                           │
│  └─ Test: JSON parsing                                          │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     CI/CD Pipeline (GitHub Actions)              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  On Push/PR to main:                                             │
│  ├─ npm install                                                  │
│  ├─ npm run lint                                                 │
│  ├─ npm run compile                                              │
│  ├─ npm run build:webview                                        │
│  └─ xvfb-run npm run test:e2e                                   │
│                                                                   │
│  On Tag (v*):                                                    │
│  ├─ (All above steps)                                            │
│  └─ vsce publish                                                 │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         Data Flow                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  User clicks "Load JSON"                                         │
│  ↓                                                               │
│  Vue component sends postMessage to extension                    │
│  ↓                                                               │
│  Extension shows file picker                                     │
│  ↓                                                               │
│  Extension reads file content                                    │
│  ↓                                                               │
│  Extension sends fileLoaded message to Webview                   │
│  ↓                                                               │
│  Vue component parses JSON                                       │
│  ↓                                                               │
│  Vue component updates Gantt chart                               │
│                                                                   │
│  User drags task bar                                             │
│  ↓                                                               │
│  Frappe Gantt fires on_date_change                              │
│  ↓                                                               │
│  gantt.ts callback converts dates to ISO format                  │
│  ↓                                                               │
│  Vue component sends postMessage with updateTask                 │
│  ↓                                                               │
│  Extension displays notification with updated task info          │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```
