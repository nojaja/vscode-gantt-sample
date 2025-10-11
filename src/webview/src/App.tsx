import { useEffect, useRef, useState } from 'react';
import { Timeline, DataSet } from 'vis-timeline/standalone';
import 'vis-timeline/styles/vis-timeline-graph2d.min.css';
import './App.css';

// Type definition for VS Code API
declare global {
  interface Window {
    acquireVsCodeApi?: () => {
      postMessage: (message: any) => void;
      getState: () => any;
      setState: (state: any) => void;
    };
  }
}

interface GanttItem {
  id: number;
  content: string;
  start: string;
  end: string;
}

interface GanttData {
  items: GanttItem[];
}

function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<Timeline | null>(null);
  const itemsRef = useRef<DataSet<any> | null>(null);
  const vscodeRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Get VS Code API
    if (window.acquireVsCodeApi) {
      vscodeRef.current = window.acquireVsCodeApi();
    }

    // Initialize timeline
    if (containerRef.current && !timelineRef.current) {
      const items = new DataSet([]);
      itemsRef.current = items;

      const options = {
        editable: {
          add: false,
          updateTime: true,
          updateGroup: false,
          remove: false
        },
        margin: {
          item: 10,
          axis: 5
        },
        orientation: 'top',
        start: new Date(2025, 0, 1),
        end: new Date(2025, 0, 31)
      };

      timelineRef.current = new Timeline(containerRef.current, items, options);

      // Handle item updates
      timelineRef.current.on('changed', (properties: any) => {
        if (properties && properties.items && properties.items.length > 0) {
          const itemId = properties.items[0];
          const item = items.get(itemId);
          
          if (item && vscodeRef.current) {
            vscodeRef.current.postMessage({
              type: 'taskUpdated',
              data: {
                id: item.id,
                content: item.content,
                start: item.start.toISOString(),
                end: item.end.toISOString()
              }
            });
          }
        }
      });

      setIsReady(true);
    }

    // Listen for messages from extension
    const messageHandler = (event: MessageEvent) => {
      const message = event.data;
      
      switch (message.type) {
        case 'loadData':
          if (itemsRef.current && message.data && message.data.items) {
            const formattedItems = message.data.items.map((item: GanttItem) => ({
              id: item.id,
              content: item.content,
              start: new Date(item.start),
              end: new Date(item.end)
            }));
            itemsRef.current.clear();
            itemsRef.current.add(formattedItems);
            
            // Fit timeline to data
            if (timelineRef.current) {
              timelineRef.current.fit();
            }
          }
          break;
      }
    };

    window.addEventListener('message', messageHandler);

    // Signal ready to extension
    if (vscodeRef.current) {
      vscodeRef.current.postMessage({ type: 'ready' });
    }

    return () => {
      window.removeEventListener('message', messageHandler);
      if (timelineRef.current) {
        timelineRef.current.destroy();
      }
    };
  }, []);

  return (
    <div className="app">
      <div className="header">
        <h1>Gantt Chart</h1>
        <p>Drag tasks to update start and end dates</p>
      </div>
      <div ref={containerRef} className="timeline-container"></div>
      {!isReady && <div className="loading">Initializing timeline...</div>}
    </div>
  );
}

export default App;
