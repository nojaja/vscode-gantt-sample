import * as path from 'path';
import { runTests } from '@vscode/test-electron';
import { chromium, Browser, Page } from 'playwright';

async function main() {
    try {
        // The folder containing the Extension Manifest package.json
        const extensionDevelopmentPath = path.resolve(__dirname, '../../');

        // The path to the extension test script
        const extensionTestsPath = path.resolve(__dirname, './suite/index');

        // Download VS Code, unzip it and run the integration test
        console.log('Starting E2E tests...');
        console.log('Extension path:', extensionDevelopmentPath);

        await runTests({
            extensionDevelopmentPath,
            extensionTestsPath,
            launchArgs: [
                '--disable-extensions', // Disable other extensions
                extensionDevelopmentPath
            ]
        });

        console.log('E2E tests completed successfully!');
    } catch (err) {
        console.error('Failed to run tests:', err);
        process.exit(1);
    }
}

main();
