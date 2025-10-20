import path from 'path';
import { fileURLToPath } from 'url';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import { VueLoaderPlugin } from 'vue-loader';
import CopyPlugin from 'copy-webpack-plugin';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const commonRules = [
  { test: /\.vue$/, loader: 'vue-loader' },
  { test: /\.ts$/, use: 'ts-loader', exclude: /node_modules/ },
  { test: /\.css$/, use: ['style-loader', 'css-loader'] }
];

const webviewConfig = {
  mode: 'production',
  devtool: 'source-map',
  target: 'web',
  entry: {
    webview: path.resolve(__dirname, '../src/webview/main.ts')
  },
  output: {
    filename: 'webview.bundle.js',
    path: path.resolve(__dirname, '../dist')
  },
  resolve: {
    extensions: ['.ts', '.js', '.vue']
  },
  module: { rules: commonRules },
  plugins: [
    new VueLoaderPlugin(),
    new HtmlWebpackPlugin({ template: path.resolve(__dirname, '../src/webview/index.html'), chunks: ['webview'] }),
    new CopyPlugin({ patterns: [{ from: path.resolve(__dirname, '../src/webview/assets'), to: 'assets' }] })
  ]
};

const extensionConfig = {
  mode: 'production',
  devtool: 'source-map',
  target: 'node',
  entry: {
    extension: path.resolve(__dirname, '../src/extension/index.ts')
  },
  output: {
    filename: 'extension.bundle.cjs',
    path: path.resolve(__dirname, '../dist'),
    libraryTarget: 'commonjs2'
  },
  resolve: {
    extensions: ['.ts', '.js']
  },
  module: { rules: commonRules },
  externals: {
    // vscode API should not be bundled into the extension host bundle
    vscode: 'commonjs vscode'
  }
};

export default [webviewConfig, extensionConfig];
