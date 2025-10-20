# vscode-gantt-extension

最小限の VSCode ガントチャート拡張サンプル。

セットアップ (PowerShell の場合):

```
npm ci
npm run build
```

テスト実行:

```
npm run test
npm run test:ci    # カバレッジチェックを含む
```

E2E (簡易):

```
npm run e2e:cli
npm run e2e:electron
```

PowerShell の注意点: 複数コマンドを連結する場合は `;` を使用してください。

typedoc 実行:

```
npm run docs
```

生成先は `docs/api` です。JSDoc は日本語で「処理名 / 処理概要 / 実装理由」を各公開 API に追加してください。

詳細は `package.json` の scripts を確認してください。

# vscode-gantt-sample
VS Code 拡張：ガントチャート表示プラグイン
