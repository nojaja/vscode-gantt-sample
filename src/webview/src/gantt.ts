import Gantt from 'frappe-gantt';

export interface Task {
  id: string;
  name: string;
  start: string;
  end: string;
  progress: number;
  dependencies?: string;
}

/**
 * 処理名: Gantt 初期化関数
 * 処理概要: 指定したコンテナにfrappe-ganttインスタンスを生成し、イベントコールバックを設定する。
 * 実装理由: ガントチャートの描画と、日付変更などのイベントを上位に通知するために必要。
 * @param container 描画先のDOM要素
 * @param tasks 初期タスク配列
 * @param viewMode 表示モード（Day/Week/Monthなど）
 * @param onDateChange 日付変更時のコールバック（task, start, end）
 * @returns 生成されたGanttインスタンス
 */
export function initGantt(
  container: HTMLElement,
  tasks: Task[],
  viewMode: string,
  onDateChange: (task: any, start: string, end: string) => void
) {
  const gantt = new Gantt(container, tasks, {
    view_mode: viewMode,
    /**
     * 処理名: 日付変更コールバック
     * 処理概要: Gantt上でタスクの日付が変更された際に呼ばれる関数
     * 実装理由: DateオブジェクトをISO形式の日付文字列に変換して上位へ渡すため
     * @param task - 変更されたタスクオブジェクト
     * @param start - 変更後の開始日 (Date)
     * @param end - 変更後の終了日 (Date)
     */
    on_date_change: (task: any, start: Date, end: Date) => {
      const startStr = start.toISOString().split('T')[0];
      const endStr = end.toISOString().split('T')[0];
      onDateChange(task, startStr, endStr);
    },
    /**
     * 処理名: タスククリックコールバック
     * 処理概要: タスクがクリックされた際に呼ばれる関数
     * 実装理由: ユーザ操作のログ出力や今後の詳細表示などのフックとして利用するため
     * @param task - クリックされたタスクオブジェクト
     */
    on_click: (task: any) => {
      console.log('Task clicked:', task);
    },
    /**
     * 処理名: ビュー変更コールバック
     * 処理概要: 表示モードが切り替わった際に呼ばれる関数
     * 実装理由: ビュー変更をログに残し必要に応じて外部連携するため
     * @param mode - 新しいビューのモード名
     */
    on_view_change: (mode: string) => {
      console.log('View mode changed:', mode);
    }
  });

  return gantt;
}

/**
 * 処理名: ガントチャートのタスク更新
 * 処理概要: 既存のGanttインスタンスに対してタスク配列を再設定（リフレッシュ）する。
 * 実装理由: 外部でファイル読み込みや編集が行われた際に、表示中のチャートを最新のデータで更新するため
 * @param ganttInstance Ganttのインスタンス
 * @param tasks 更新後のタスク配列
 */
export function updateGanttTasks(ganttInstance: any, tasks: Task[]) {
  ganttInstance.refresh(tasks);
}
