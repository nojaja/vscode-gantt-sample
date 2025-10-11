# Changelog

All notable changes to the "vscode-gantt-sample" extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.1] - 2025-10-11

### Added
- Initial release of VS Code Gantt Chart extension
- `Open Gantt Chart` command to display interactive Gantt chart
- React + Vite-based webview with vis-timeline integration
- Support for loading gantt.json from workspace root
- Drag & drop functionality to update task start/end dates
- IPC communication between extension and webview
- E2E tests with @vscode/test-electron and Mocha
- GitHub Actions CI workflow for automated testing
- Build scripts: compile, watch, test, package, publish
- Sample gantt.json with project tasks
- Comprehensive documentation (README, DEVELOPMENT.md)
- VS Code debugging configuration (.vscode/launch.json)
- VS Code build tasks (.vscode/tasks.json)

### Features
- **Interactive Timeline**: Drag tasks to update dates
- **Theme Support**: Automatically adapts to VS Code theme
- **Data Persistence**: Reads/writes to gantt.json file
- **Real-time Updates**: Task changes sent to extension host via IPC
- **Developer Experience**: Hot reload in watch mode

### Technical Details
- TypeScript 5.3.3
- React 18.2.0
- Vite 5.0.12
- vis-timeline 7.7.3
- VS Code Engine: ^1.85.0
