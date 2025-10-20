const path = require('path');
const Mocha = require('mocha');

/**
 * エクスポート関数: run
 * VS Code の extension test runner はこの run() を呼び出してテストを実行します。
 */
module.exports.run = function () {
  return new Promise((resolve, reject) => {
    const mocha = new Mocha({ ui: 'bdd', color: true });
    const spec = path.resolve(__dirname, 'specs', 'gantt.e2e.cjs');
    mocha.addFile(spec);

    try {
      mocha.run((failures) => {
        if (failures && failures > 0) {
          reject(new Error('Tests failed with ' + failures + ' failures'));
        } else {
          resolve();
        }
      });
    } catch (err) {
      reject(err);
    }
  });
};
