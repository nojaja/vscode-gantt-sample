# vscode-gantt-sample
VS Code 拡張：ガントチャート表示プラグイン

## 概要

このVS Code拡張機能は、vis-timelineライブラリを使用してインタラクティブなガントチャートをWebview内で表示します。React + Viteをベースにしたモダンなアーキテクチャで構築されています。

## 機能

- **Open Gantt Chart** コマンドでガントチャートを開く
- JSONファイルからタスクデータを読み込み
- タスクのドラッグ＆ドロップで開始日・終了日を更新
- 拡張ホストとWebview間のIPC通信
- E2Eテスト（@vscode/test-electron + Playwright）

## 開発環境のセットアップ

```bash
# 依存関係のインストール
npm install
cd src/webview && npm install && cd ../..

# ビルド
npm run compile

# 開発モード（ウォッチモード）
npm run watch
```

## スクリプト

- `npm run compile` - 拡張機能とWebviewをビルド
- `npm run watch` - ウォッチモードで開発
- `npm run test:e2e` - E2Eテストを実行
- `npm run package` - .vsixパッケージを作成
- `npm run publish` - Marketplaceに公開

## 使い方

1. コマンドパレット（Ctrl+Shift+P / Cmd+Shift+P）を開く
2. "Open Gantt Chart"と入力して実行
3. Webviewにガントチャートが表示されます

プロジェクトルートに`gantt.json`ファイルがあれば自動的に読み込まれます。

### gantt.jsonの形式

```json
{
  "items": [
    {
      "id": 1,
      "content": "タスク名",
      "start": "2025-01-01",
      "end": "2025-01-05"
    }
  ]
}
```

## テスト

```bash
npm run test:e2e
```

## ライセンス

MIT

