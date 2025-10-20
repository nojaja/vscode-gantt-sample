<template>
  <div class="gantt-canvas-root">
    <div style="width:100%;height:400px;background:#fff;position:absolute">
        <div class="gantt-canvas" ref="container" style="width:100%;height:400px;background:#fff;position:absolute"></div>
    </div>
    <div class="gantt-status" style="padding:8px;font-family:Segoe UI,Arial,sans-serif;color:#333">
      <strong>初期化状態:</strong>
      <span>{{ initStatus }}</span>
    </div>
      <div style="padding:8px;display:flex;gap:8px">
        <button id="create-link-btn">リンク作成 (t1 → t2)</button>
        <button id="delete-link-btn">リンク削除 (t1 → t2)</button>
      </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { VisWrapper } from '../lib/visWrapper';

/**
 * 処理名: Gantt Canvas 初期化
 *
 * 処理概要: VisActor / VTable をラッパー経由で初期化し、描画・編集イベントをハンドルする
 *
 * 実装理由: WebView 側のレンダラ責務を分離し、ライブラリ差し替えやテストを容易にするため
 */
const container = ref<HTMLElement | null>(null);
const initStatus = ref('未初期化');

onMounted(async () => {
  console.log('GanttCanvas onMounted start', { containerExists: !!container.value });
  initStatus.value = 'onMounted';
  // VisActor / VTable を動的に読み込み、存在すれば初期化する
  if (!container.value) {
    console.warn('GanttCanvas: container not found');
    initStatus.value = 'container not found';
    return;
  }
  try {
    const wrapper = new VisWrapper(container.value);
    console.log('GanttCanvas: created VisWrapper');
    initStatus.value = 'init start';
    const ok = await wrapper.init();
    console.log('GanttCanvas: VisWrapper.init returned', ok);
    if (!ok) {
      console.warn('GanttCanvas: VisWrapper.init failed or returned false');
      initStatus.value = 'init failed';
      return;
    }
    initStatus.value = 'init ok';

    // E2E: WebView が extension からのメッセージを受け取り、応答するサンプル
    const vscode = (window as any).acquireVsCodeApi ? (window as any).acquireVsCodeApi() : null;
    window.addEventListener('message', (event) => {
      const msg = event.data;
      if (!msg || !msg.command) return;
      if (msg.command === 'ping') {
        // 応答を extension に送る
        if (vscode) vscode.postMessage({ command: 'pong', payload: msg.payload });
      }

      // E2E: シミュレーションコマンドを受け取り、wrapper からイベントを発火する
      if (msg.command === 'simulate_move') {
        // payload: { id, from, to }
        wrapper['emit']('taskmove', msg.payload);
      }

      if (msg.command === 'simulate_link') {
        // payload: { from, to }
        wrapper['emit']('linkcreate', msg.payload);
      }
    });

    // 編集イベントを監視して extension に通知する
    const forward = (cmd: string) => (info: any) => {
      if (vscode) vscode.postMessage({ command: cmd, payload: info });
    };

    wrapper.on('taskmove', forward('taskmove'));
    wrapper.on('linkcreate', forward('linkcreate'));
    // ドキュメントに基づくイベント名も購読（change_cell_value => map to taskmove）
    wrapper.on('change_cell_value', (info: any) => {
      if (vscode) vscode.postMessage({ command: 'taskmove', payload: info });
    });
    wrapper.on('click_cell', (info: any) => {
      if (vscode) vscode.postMessage({ command: 'click_cell', payload: info });
    });

    // 暫定: サンプルタスクを描画して UI を確認できるようにする
  console.log('GanttCanvas: calling wrapper.loadTasks');
    wrapper.loadTasks([
      { id: 't1', title: '要件定義', start: '2025-10-01', end: '2025-10-05' },
      { id: 't2', title: '設計レビュー', start: '2025-10-06', end: '2025-10-08' },
      { id: 't3', title: '実装', start: '2025-10-09', end: '2025-10-18' }
    ] as any);
    console.log('GanttCanvas: wrapper.loadTasks completed');
    initStatus.value = 'tasks loaded';
    // attach test buttons for manual link ops
    try {
      const createBtn = document.getElementById('create-link-btn');
      const deleteBtn = document.getElementById('delete-link-btn');
      if (createBtn) createBtn.addEventListener('click', () => wrapper.createLink('t1', 't2', { type: 'FS' }));
      if (deleteBtn) deleteBtn.addEventListener('click', () => wrapper.deleteLink('t1', 't2'));
    } catch (e) {
      console.warn('attach link button handlers failed', e);
    }
  } catch (err) {
    console.error('VisWrapper 初期化エラー', err);
    if (container.value) container.value.innerHTML = '<div style="padding:16px;color:#c00">ガントの初期化に失敗しました。コンソールを確認してください。</div>';
    initStatus.value = 'init error';
  }
});
</script>
