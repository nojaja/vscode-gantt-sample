# vscode-gantt-sample
VS Code 拡張：ガントチャート表示プラグイン

## 概要

このVS Code拡張機能は、Vue 3 と Frappe Gantt を使用して、対話的なガントチャートを表示・編集できます。

## 機能

- **Open Gantt Chart**: コマンドパレットからガントチャートビューを開く
- **JSON/CSV読み込み**: JSON または CSV ファイルからタスクデータを読み込む
- **対話的編集**: ドラッグでタスクの日付を変更
- **ビューモード切替**: Day, Week, Month の表示モードを切り替え

## 使い方

1. コマンドパレット (`Ctrl+Shift+P` / `Cmd+Shift+P`) を開く
2. "Open Gantt Chart" を実行
3. ガントチャートビューが開きます
4. "Load JSON" または "Load CSV" ボタンでファイルを読み込む

## サンプルデータ

`examples/` フォルダにサンプルデータがあります：
- `sample.json`: JSON形式のサンプル
- `sample.csv`: CSV形式のサンプル

### データ形式

#### JSON形式
```json
[
  {
    "id": "Task 1",
    "name": "タスク名",
    "start": "2024-01-01",
    "end": "2024-01-10",
    "progress": 50,
    "dependencies": ""
  }
]
```

#### CSV形式
```csv
id,name,start,end,progress,dependencies
Task 1,タスク名,2024-01-01,2024-01-10,50,
```

## 開発

### ビルド

```bash
npm install
npm run build
```

### ビルドコマンド

- `npm run compile`: TypeScript のコンパイル
- `npm run build:webview`: Webview のビルド（Vue 3 SFC）
- `npm run build`: すべてをビルド
- `npm run lint`: ESLint 実行

### テスト

```bash
npm run test:e2e
```

## 技術スタック

- **VS Code Extension API**: 拡張機能の基盤
- **Vue 3**: Webview UI フレームワーク
- **TypeScript**: 型安全な開発
- **Frappe Gantt**: ガントチャートライブラリ
- **Webpack**: Webview バンドラー
- **@vscode/test-electron + Playwright**: E2Eテスト

## ライセンス

MIT
