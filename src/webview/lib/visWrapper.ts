import type { Task, Dependency } from '../../common/types';

// Use static import for the vtable/gantt package (no dynamic import or fallback)
// vtable types are provided by the package; use any where precise types are not available
import * as VTableGantt from '@visactor/vtable-gantt';
type VTableAny = any;

/**
 * 処理名: Vis ラッパー
 *
 * 処理概要: VisActor / VTable の初期化と主要イベントの抽象化されたインターフェースを提供する
 *
 * 実装理由: テストや将来的なライブラリ差し替えを容易にするために抽象層を設ける
 */
export class VisWrapper {
    private initialized = false;
    private vtable: VTableAny | null = null;
    private isGantt = false;
    private listeners: Record<string, Array<(...args: any[]) => void>> = {};

    constructor(private container: HTMLElement) { }

    /**
     * 処理名: 初期化
     *
     * 処概要: 実際の VisActor/VTable を動的に読み込み初期化する。
     *
     * 実装理由: ライブラリが存在しない場合でもフォールバックを提供するため
     */
    public async init() {
        try {
            if (!VTableGantt) {
                this.container.innerHTML = '<div style="padding:12px;color:#666">VTable 未インストール</div>';
                return false;
            }

            // Prefer GanttTable / Gantt constructor if provided by the gantt package
            const Gantt = VTableGantt.Gantt;
            this.isGantt = !!Gantt;
            if (!Gantt) {
                this.container.innerHTML = '<div style="padding:12px;color:#666">VTable テーブルコンストラクタが見つかりません</div>';
                return false;
            }

            const width = Math.floor(this.container.clientWidth || 800);
            const height = Math.floor(this.container.clientHeight || 400);
            const records = [
                {
                    id: 0,
                    name: 'Planning',
                    type: 'project',
                    children: [
                        {
                            id: 1,
                            name: 'Michael Smith 1',
                            start: '2024-11-15',
                            end: '2024-11-15',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/wolf.jpg'
                        },
                        {
                            id: 2,
                            name: 'Emily 2',
                            start: '2024-11-17',
                            end: '2024-11-18',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/bear.jpg'
                        },
                        {
                            id: 3,
                            name: 'Rramily 3',
                            start: '2024-11-19',
                            end: '2024-11-20',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/bear.jpg'
                        },
                        {
                            id: 4,
                            name: 'Lichael Join 4',
                            start: '2024-11-21',
                            end: '2024-11-21',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/wolf.jpg'
                        }
                    ]
                },
                {
                    id: 300,
                    name: 'Research',
                    type: 'project',
                    children: [
                        {
                            id: 5,
                            name: 'Ryan 5',
                            start: '2024-11-18',
                            end: '2024-11-21',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/rabbit.jpg'
                        }
                    ]
                },
                {
                    name: 'Goal Setting',
                    type: 'project',
                    children: [
                        {
                            id: 6,
                            name: 'Daniel Davis 6',
                            start: '2024-11-21',
                            end: '2024-11-22',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/cat.jpg'
                        },
                        {
                            id: 7,
                            name: 'Lauren 7',
                            start: '2024-11-18',
                            end: '2024-11-19',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/flower.jpg'
                        }
                    ]
                },

                {
                    name: 'Strategy',
                    type: 'project',
                    children: [
                        {
                            id: 8,
                            name: 'Tacarah Siller 8',
                            start: '2024-11-20',
                            end: '2024-11-21',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/bear.jpg'
                        },
                        {
                            id: 9,
                            name: 'Camentew Olision 9',
                            start: '2024-11-25',
                            end: '2024-11-26',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/wolf.jpg'
                        },
                        {
                            id: 10,
                            name: 'Sarah Miller 10',
                            start: '2024-11-17',
                            end: '2024-11-18',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/bear.jpg'
                        },
                        {
                            id: 11,
                            name: 'Matthew Wilson 11',
                            start: '2024-11-22',
                            end: '2024-11-25',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/wolf.jpg'
                        },
                        {
                            id: 12,
                            name: 'Grarah Poliller 12',
                            start: '2024-11-23',
                            end: '2024-11-24',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/bear.jpg'
                        }
                    ]
                },
                {
                    name: 'Execution',
                    type: 'project',
                    children: [
                        {
                            id: 13,
                            name: 'Ashley Taylor 13',
                            start: '2024-11-22',
                            end: '2024-11-25',

                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/rabbit.jpg'
                        },
                        {
                            id: 14,
                            name: 'Megan 14',
                            start: '2024-11-27',
                            end: '2024-11-30',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/cat.jpg'
                        },
                        {
                            id: 15,
                            name: 'David 15',
                            start: '2024-12-10',
                            end: '2024-12-18',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/flower.jpg'
                        }
                    ]
                },
                {
                    name: 'Monitoring',
                    type: 'project',
                    children: [
                        {
                            id: 16,
                            name: 'Hannah 16',
                            start: '2024-11-20',
                            end: '2024-11-30',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/bear.jpg'
                        },
                        {
                            id: 17,
                            name: 'Andrew 17',
                            start: '2024-12-02',
                            end: '2024-12-18',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/wolf.jpg'
                        }
                    ]
                },
                {
                    name: 'Reporting',
                    type: 'project',
                    children: [
                        {
                            id: 18,
                            name: 'Joshua Anderson 18',
                            start: '2024-12-22',
                            end: '2024-12-28',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/rabbit.jpg'
                        }
                    ]
                },
                {
                    name: 'Process review',
                    type: 'project',
                    children: [
                        {
                            id: 19,
                            name: 'Christopher Moore 19',
                            start: '2024-11-25',
                            end: '2024-11-30',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/cat.jpg'
                        },
                        {
                            id: 20,
                            name: 'Emma 20',
                            start: '2024-12-01',
                            end: '2024-12-18',
                            avatar: 'https://lf9-dp-fe-cms-tos.byteorg.com/obj/bit-cloud/VTable/custom-render/flower.jpg'
                        }
                    ]
                }
            ];
            const links = [
                {
                    type: VTableGantt.TYPES.DependencyType.StartToStart,
                    linkedFromTaskKey: 1,
                    linkedToTaskKey: 2
                },
                {
                    type: VTableGantt.TYPES.DependencyType.FinishToStart,
                    linkedFromTaskKey: 2,
                    linkedToTaskKey: 3
                },
                {
                    type: VTableGantt.TYPES.DependencyType.StartToStart,
                    linkedFromTaskKey: 3,
                    linkedToTaskKey: 5
                },
                {
                    type: VTableGantt.TYPES.DependencyType.FinishToFinish,
                    linkedFromTaskKey: 5,
                    linkedToTaskKey: 4
                },
                {
                    type: VTableGantt.TYPES.DependencyType.StartToStart,
                    linkedFromTaskKey: 8,
                    linkedToTaskKey: 9
                },
                {
                    type: VTableGantt.TYPES.DependencyType.FinishToStart,
                    linkedFromTaskKey: 9,
                    linkedToTaskKey: 10
                }
            ]

            const columns = [
                {
                    field: 'name',
                    title: 'PROCESS',
                    width: 'auto',
                    tree: true,
                    editor: 'input'
                }
            ];

            // Gantt-specific options: enable sub-task layout if supported
            const opts: any = {
                overscrollBehavior: 'none',
                // container: this.container,
                // width,
                // height,
                // columns used for task list table; provide under taskListTable so Gantt will create ListTable
                records,
                taskListTable: {
                    columns,
                    // tableWidth: 400,
                    // minTableWidth: 400,
                    // maxTableWidth: 800,
                    theme: {
                        bodyStyle: {
                            bgColor: 'white',
                            color: 'rgb(115 115 115)'
                        },
                        headerStyle: {
                            color: 'white'
                        }
                    }
                },
                resizeLineStyle: {
                    lineColor: 'green',
                    lineWidth: 3
                },
                tasksShowMode: VTableGantt.TYPES.TasksShowMode.Project_Sub_Tasks_Inline,
                frame: {
                    outerFrameStyle: {
                        borderLineWidth: 1,
                        borderColor: '#e1e4e8',
                        cornerRadius: 8
                    },
                    verticalSplitLine: {
                        lineColor: '#e1e4e8',
                        lineWidth: 3
                    },
                    verticalSplitLineMoveable: true,
                    verticalSplitLineHighlight: {
                        lineColor: 'green',
                        lineWidth: 3
                    }
                },
                grid: {
                    horizontalLine: {
                        lineWidth: 1,
                        lineColor: '#e1e4e8'
                    },
                    verticalLine: {
                        lineWidth: 1,
                        lineColor: '#e1e4e8'
                    }
                },
                headerRowHeight: 60,
                rowHeight: 40,
                taskBar: {
                    resizable: true,
                    startDateField: 'start',
                    endDateField: 'end',
                    progressField: 'progress',
                    labelText: '{name}',
                    labelTextStyle: {
                        fontFamily: 'Arial',
                        fontSize: 14,
                        textAlign: 'center',
                        color: 'white'
                    },
                    barStyle: {
                        width: 22,
                        barColor: 'rgb(68 99 244)',
                        completedBarColor: '#91e8e0',
                        cornerRadius: 15,
                        borderColor: 'black',
                        borderLineWidth: 1
                    }
                },
                // taskKeyField: 'id',
                // enable dependency editing UI where supported
                dependency: {
                    linkCreatable: true,
                    linkSelectable: true,
                    linkDeletable: true,
                    links
                },
                timelineHeader: {
                    verticalLine: {
                        lineColor: '#e1e4e8',
                        lineWidth: 1
                    },
                    horizontalLine: {
                        lineColor: '#e1e4e8',
                        lineWidth: 1
                    },
                    backgroundColor: '#63a8ff',
                    scales: [
                        {
                            unit: 'day',
                            step: 1,
                            format(date: { dateIndex: { toString: () => any; }; }) {
                                return date.dateIndex.toString();
                            },
                            style: {
                                fontSize: 20,
                                fontWeight: 'bold',
                                color: 'white'
                            }
                        }
                    ]
                },
                scrollStyle: {
                    scrollRailColor: 'RGBA(246,246,246,0.5)',
                    visible: 'scrolling',
                    width: 6,
                    scrollSliderCornerRadius: 2,
                    scrollSliderColor: '#5cb85c'
                },
                minDate: '2024-11-14',
                maxDate: '2024-12-31'
            };


            // インスタンス生成: ライブラリによってコンストラクタのシグネチャが異なることがあるため
            // 複数パターンで試行して安全に初期化する
            let ganttInstance: any = null;
            let constructError: any = null;


            ganttInstance = new Gantt(this.container, opts);

            if (!ganttInstance) {
                console.error('VisWrapper: failed to construct Table instance', constructError);
                this.container.innerHTML = '<div style="padding:12px;color:#c00">Vis 初期化エラー（コンストラクタ失敗）</div>';
                return false;
            }
            this.vtable = ganttInstance;

            console.log('VisWrapper: initialized successfully', { isGantt: this.isGantt });
            this.initialized = true;
            return true;
        } catch (err) {
            console.error('VisWrapper init error', err);
            this.container.innerHTML = '<div style="padding:12px;color:#c00">Vis 初期化エラー</div>';
            return false;
        }
    }

    public on(event: string, handler: (...args: any[]) => void) {
    }

    private emit(event: string, ...args: any[]) {
    }

    public loadTasks(tasks: Task[]) {
    }

    public async setDependencies(deps: Dependency[]) {
    }

    // Convenience helpers to programmatically create or delete a link
    public createLink(from: string, to: string, meta: any = {}) {
    }

    public deleteLink(idOrFrom: string, to?: string) {
    }
}
