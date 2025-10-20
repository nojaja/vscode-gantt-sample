// Minimal entry: directly initialize VisWrapper into the webview to avoid SFC build issues.
console.log('webview bundle start (direct VisWrapper entry)');

async function startDirect() {
    try {
        const appEl = document.getElementById('app');
        if (!appEl) {
            console.error('main: #app not found');
            return;
        }

        // normalize document/body so percentage heights work inside the webview
        document.documentElement.style.height = '100%';
        document.body.style.height = '100%';
        document.body.style.margin = '0';

        // clear and create container. Use flex layout so Gantt can size to available area
        appEl.innerHTML = '';
    // ensure the app root can be used as a positioned container
    // (do this here because scoped component styles won't affect the outer #app)
    // appEl.style.position = 'relative';
    //     appEl.style.display = 'block';
    //     appEl.style.flexDirection = 'column';
        appEl.style.height = '100%';

        const minHeight = Math.floor(appEl.clientHeight || 400);
        const container = document.createElement('div');
        container.style.width = '100%';
        container.style.height = '100%';
        container.style.position = 'relative';
        container.style.display = 'block';
        container.style.minHeight = `${minHeight}px`;
        appEl.appendChild(container);

        const mod = await import('./lib/visWrapper');
        const VisWrapper = (mod as any).VisWrapper || (mod as any).default?.VisWrapper || (mod as any).default || mod;
        if (!VisWrapper) {
            appEl.innerHTML = '<div style="padding:12px;color:#c00">VisWrapper モジュールが見つかりません。</div>';
            console.error('VisWrapper module missing', mod);
            return;
        }

        const wrapper = new (VisWrapper as any)(container);
        console.log('main: created VisWrapper, initializing');
        const ok = await wrapper.init();
        console.log('main: wrapper.init ->', ok);
        if (!ok) {
            console.warn('main: wrapper.init returned false');
            return;
        }

        wrapper.loadTasks([
            { id: 't1', title: '要件定義', start: '2025-10-01', end: '2025-10-05' },
            { id: 't2', title: '設計レビュー', start: '2025-10-06', end: '2025-10-08' },
            { id: 't3', title: '実装', start: '2025-10-09', end: '2025-10-18' }
        ] as any);

        console.log('main: tasks loaded via direct VisWrapper');
    } catch (err) {
        console.error('main: direct start failed', err);
        const appEl = document.getElementById('app');
        if (appEl) appEl.innerHTML = '<div style="padding:12px;color:#c00">直接初期化に失敗しました。コンソールを確認してください。</div>';
    }
}

startDirect();
