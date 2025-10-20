module.exports = {
  forbidden: [
    {
      name: 'extension-to-webview',
      comment: 'src/extension は src/webview に直接依存してはならない',
      severity: 'error',
      from: { path: '^src/extension' },
      to: { path: '^src/webview' }
    }
  ],
  options: {
    doNotFollow: { path: 'node_modules' }
  }
};
