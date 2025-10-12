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

const vscode = acquireVsCodeApi();

export default defineComponent({
  name: 'App',
  setup() {
    const ganttContainer = ref<HTMLElement | null>(null);
    const viewMode = ref('Week');
    let ganttInstance: any = null;

    const loadJSON = () => {
      vscode.postMessage({ type: 'loadFile', payload: 'json' });
    };

    const loadCSV = () => {
      vscode.postMessage({ type: 'loadFile', payload: 'csv' });
    };

    const changeViewMode = () => {
      if (ganttInstance) {
        ganttInstance.change_view_mode(viewMode.value);
      }
    };

    const handleMessage = (event: MessageEvent) => {
      const message = event.data;
      switch (message.type) {
        case 'fileLoaded':
          handleFileLoaded(message.payload);
          break;
      }
    };

    const handleFileLoaded = (payload: { fileType: string; content: string }) => {
      try {
        let tasks;
        if (payload.fileType === 'json') {
          tasks = JSON.parse(payload.content);
        } else if (payload.fileType === 'csv') {
          tasks = parseCSV(payload.content);
        }
        
        if (tasks && ganttInstance) {
          updateGanttTasks(ganttInstance, tasks);
        }
      } catch (error) {
        console.error('Failed to parse file:', error);
      }
    };

    const parseCSV = (content: string) => {
      const lines = content.trim().split('\n');
      if (lines.length < 2) {
        return [];
      }
      
      const headers = lines[0].split(',').map(h => h.trim());
      const tasks = [];
      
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
