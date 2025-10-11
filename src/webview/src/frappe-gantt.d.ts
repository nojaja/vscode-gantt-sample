declare module 'frappe-gantt' {
  export interface GanttTask {
    id: string;
    name: string;
    start: string;
    end: string;
    progress: number;
    dependencies?: string;
  }

  export interface GanttOptions {
    view_mode?: string;
    on_date_change?: (task: any, start: Date, end: Date) => void;
    on_click?: (task: any) => void;
    on_view_change?: (mode: string) => void;
  }

  export default class Gantt {
    constructor(element: HTMLElement, tasks: GanttTask[], options?: GanttOptions);
    refresh(tasks: GanttTask[]): void;
    change_view_mode(mode: string): void;
  }
}
