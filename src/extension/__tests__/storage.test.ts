import { Storage } from '../storage';

class MockMemento {
  private map = new Map<string, any>();
  get(key: string) { return this.map.get(key); }
  update(key: string, value: any) { this.map.set(key, value); return Promise.resolve(); }
}

describe('Storage', () => {
  it('save and load', async () => {
    const m = new MockMemento() as any;
    const s = (Storage as any).getInstance(m) as Storage;
    const tasks = [{ id: '1', title: 't', start: '2020-01-01', end: '2020-01-02' }];
    await s.save(tasks as any);
    const loaded = s.load();
    expect(loaded).toEqual(tasks);
  });
});
