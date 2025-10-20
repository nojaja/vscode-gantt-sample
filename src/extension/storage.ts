import { Task } from '../common/types.js';

/**
 * 処理名: 永続化ストレージ
 *
 * 処理概要: WebView から受け取ったタスクを JSON で永続化するラッパー（singleton）
 *
 * 実装理由: vscode のグローバル state を一元管理し、テスト時にモック化しやすくするため
 */
export class Storage {
    private static instance: Storage | null = null;

    // state は vscode.Memento 相当のオブジェクト（テストしやすく any を受け取る）
    private constructor(private state: any) { }

    public static getInstance(state?: any) {
        if (!Storage.instance) {
            if (!state) throw new Error('state is required for first initialization');
            Storage.instance = new Storage(state);
        }
        return Storage.instance;
    }

    public async save(tasks: Task[]) {
        if (this.state && typeof this.state.update === 'function') {
            await this.state.update('gantt.tasks', tasks);
            return;
        }
        throw new Error('state.update is not available');
    }

    public load(): Task[] {
        if (this.state && typeof this.state.get === 'function') {
            return (this.state.get('gantt.tasks') as Task[]) || [];
        }
        return [];
    }
}
