<template>
  <div class="gantt-container">
    <div class="toolbar">
      <h2>Gantt Chart Viewer</h2>
      <div class="buttons">
        <button @click="loadJSON">Load JSON</button>
        <button @click="loadCSV">Load CSV</button>
        <select v-model="viewMode" @change="changeViewMode">
          <option value="Day">Day</option>
          <option value="Week">Week</option>
          <option value="Month">Month</option>
        </select>
      </div>
    </div>
    <div ref="ganttContainer" class="gantt-chart"></div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, onBeforeUnmount } from 'vue';
import { initGantt, updateGanttTasks } from './gantt';

declare const acquireVsCodeApi: () => {
  postMessage: (message: unknown) => void;
};

// VS Code Webview API の取得
// 処理概要: Webviewから拡張ホストへメッセージを送信するためのAPIを取得する
// 実装理由: ファイル読み込み要求やタスク更新通知を拡張側へ送信するために必要
const vscode = acquireVsCodeApi();

export default defineComponent({
  name: 'App',
  setup() {
    const ganttContainer = ref<HTMLElement | null>(null);
    const viewMode = ref('Week');
    let ganttInstance: any = null;

    /**
     * 処理名: JSONファイル読み込み要求送信
     * 処理概要: 拡張ホストへ'json'形式のファイルを選択するよう要求するメッセージを送信する
     * 実装理由: Webview側では直接ファイルシステムへアクセスできないため、拡張側にファイル選択を委譲するため
     */
    const loadJSON = () => {
      vscode.postMessage({ type: 'loadFile', payload: 'json' });
    };

    /**
     * 処理名: CSVファイル読み込み要求送信
     * 処理概要: 拡張ホストへ'csv'形式のファイルを選択するよう要求するメッセージを送信する
     * 実装理由: Webview側では直接ファイルシステムへアクセスできないため、拡張側にファイル選択を委譲するため
     */
    const loadCSV = () => {
      vscode.postMessage({ type: 'loadFile', payload: 'csv' });
    };

    /**
     * 処理名: 表示モード切替
     * 処理概要: viewModeの変更に応じてGanttインスタンスの表示モードを切り替える
     * 実装理由: ユーザがDay/Week/Monthを選択した際にチャートの表示単位を更新するため
     */
    const changeViewMode = () => {
      // ganttInstanceが存在する場合のみ変更を適用する
      if (ganttInstance) {
        ganttInstance.change_view_mode(viewMode.value);
      }
    };

    /**
     * 処理名: 拡張からのメッセージ受信ハンドラ
     * 処理概要: windowのmessageイベントを受け取り、message.typeに応じて処理を振り分ける
     * 実装理由: 拡張側がファイルを読み込んだ際などの非同期通知を受け取り、適切なハンドラへ委譲するため
     */
    const handleMessage = (event: MessageEvent) => {
      const message = event.data;
      // メッセージ種別ごとに処理を分岐する
      switch (message.type) {
        case 'fileLoaded':
          // 処理概要: ファイル読み込み完了通知を受け取り、ファイル内容を解析するハンドラを呼ぶ
          // 実装理由: ファイルの内容をWebview側で解析してチャート表示に反映するため
          handleFileLoaded(message.payload);
          break;
      }
    };

    /**
     * 処理名: 読み込まれたファイル内容の解析・反映
     * 処理概要: payloadのfileTypeに応じてJSONまたはCSVを解析し、タスク配列をGanttに反映する。
     * 実装理由: 拡張が読み込んだファイルをWebview側でパースし、表示に利用するため
     */
    const handleFileLoaded = (payload: { fileType: string; content: string }) => {
      try {
        let tasks;
        // ファイルタイプごとにパース方法を分岐する
        if (payload.fileType === 'json') {
          // JSONの場合はそのままパースする
          tasks = JSON.parse(payload.content);
        } else if (payload.fileType === 'csv') {
          // CSVの場合は独自のparseCSVで行単位に分解してオブジェクト配列を作る
          tasks = parseCSV(payload.content);
        }

        // 解析結果があり、かつGanttが初期化済みであれば表示を更新する
        if (tasks && ganttInstance) {
          updateGanttTasks(ganttInstance, tasks);
        }
      } catch (error) {
        // パース失敗時はコンソールにエラーを出す（UI通知は別途実装可能）
        console.error('Failed to parse file:', error);
      }
    };

    /**
     * 処理名: CSVパース
     * 処理概要: CSV文字列を行ごとに分割し、先頭行をヘッダとして各行をオブジェクト化した配列を返す。
     * 実装理由: CSV形式のデータをGanttが扱えるオブジェクト配列へ変換するため
     */
    const parseCSV = (content: string) => {
      const lines = content.trim().split('\n');
      // 行数がヘッダのみか空の場合は空配列を返す
      if (lines.length < 2) {
        return [];
      }

      // ヘッダ行をキーとして使用する
      const headers = lines[0].split(',').map(h => h.trim());
      const tasks = [];

      // 各データ行をヘッダに対応づけてオブジェクト化する
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const task: any = {};
        headers.forEach((header, index) => {
          task[header] = values[index];
        });
        tasks.push(task);
      }

      return tasks;
    };

    onMounted(() => {
      if (ganttContainer.value) {
        const sampleTasks = [
          {
            id: 'Task 1',
            name: 'Sample Task 1',
            start: '2024-01-01',
            end: '2024-01-05',
            progress: 50,
            dependencies: ''
          },
          {
            id: 'Task 2',
            name: 'Sample Task 2',
            start: '2024-01-03',
            end: '2024-01-08',
            progress: 30,
            dependencies: 'Task 1'
          },
          {
            id: 'Task 3',
            name: 'Sample Task 3',
            start: '2024-01-06',
            end: '2024-01-10',
            progress: 80,
            dependencies: 'Task 2'
          }
        ];

        ganttInstance = initGantt(ganttContainer.value, sampleTasks, viewMode.value, (task, start, end) => {
          vscode.postMessage({
            type: 'updateTask',
            payload: {
              id: task.id,
              name: task.name,
              start: start,
              end: end
            }
          });
        });
      }

      window.addEventListener('message', handleMessage);
    });

    onBeforeUnmount(() => {
      window.removeEventListener('message', handleMessage);
    });

    return {
      ganttContainer,
      viewMode,
      loadJSON,
      loadCSV,
      changeViewMode
    };
  }
});
</script>

<style scoped>
.gantt-container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--vscode-editor-background);
  color: var(--vscode-editor-foreground);
}

.toolbar {
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--vscode-panel-border);
}

.toolbar h2 {
  margin: 0;
  font-size: 18px;
}

.buttons {
  display: flex;
  gap: 8px;
}

button {
  background-color: var(--vscode-button-background);
  color: var(--vscode-button-foreground);
  border: none;
  padding: 6px 14px;
  cursor: pointer;
  border-radius: 2px;
}

button:hover {
  background-color: var(--vscode-button-hoverBackground);
}

select {
  background-color: var(--vscode-dropdown-background);
  color: var(--vscode-dropdown-foreground);
  border: 1px solid var(--vscode-dropdown-border);
  padding: 4px 8px;
  cursor: pointer;
}

.gantt-chart {
  flex: 1;
  overflow: auto;
  padding: 16px;
}
</style>
