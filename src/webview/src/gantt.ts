/* eslint-disable @typescript-eslint/naming-convention */
import Gantt from 'frappe-gantt';

export interface Task {
  id: string;
  name: string;
  start: string;
  end: string;
  progress: number;
  dependencies?: string;
}

export function initGantt(
  container: HTMLElement,
  tasks: Task[],
  viewMode: string,
  onDateChange: (task: any, start: string, end: string) => void
) {
  const gantt = new Gantt(container, tasks, {
    view_mode: viewMode,
    on_date_change: (task: any, start: Date, end: Date) => {
      const startStr = start.toISOString().split('T')[0];
      const endStr = end.toISOString().split('T')[0];
      onDateChange(task, startStr, endStr);
    },
    on_click: (task: any) => {
      console.log('Task clicked:', task);
    },
    on_view_change: (mode: string) => {
      console.log('View mode changed:', mode);
    }
  });

  return gantt;
}

export function updateGanttTasks(ganttInstance: any, tasks: Task[]) {
  ganttInstance.refresh(tasks);
}
/* eslint-enable @typescript-eslint/naming-convention */
