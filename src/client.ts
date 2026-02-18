import InMemoryDb from "./in-memory-db";
import Snapshot from "./snapshot";

class Client {
  private snapshot: Snapshot | undefined = undefined;
  
  constructor() {
  }

  get = (key: string): string | null => {
    if (this.snapshot) {
      return this.snapshot.get(key)?.value ?? null;
    }
    const history = InMemoryDb.get(key);
    return history?.at(history.length) ?? null;
  };
  set = (key: string, value: string): void => {
    if (this.snapshot) {
      this.snapshot.set(key, value);
    } else {
      InMemoryDb.set(key, value);
    }
  };
  delete = (key: string): boolean => {
    return this.snapshot ? this.snapshot.delete(key) : InMemoryDb.delete(key);
  };
  get_at = (key: string, timestamp: number): string | null => {
    return InMemoryDb.get_at(key, timestamp);
  };
  begin = (): void => {
    this.snapshot = new Snapshot(InMemoryDb.getData());
    console.log('Begin snapshot=',this.snapshot.getSnapshot());
  };
  commit = (): void => {
    if (!!this.snapshot) {
      console.log('Snapshot before commit: ',this.snapshot.getSnapshot());
      Object.keys(this.snapshot.getSnapshot()).forEach(key => {
        const snapshotValue = this.snapshot?.get(key);

        if (InMemoryDb.has(key)) {
          const history = InMemoryDb.get(key);
          const dataVersion = history!.length;

          if (snapshotValue?.version! < dataVersion) {
            throw new Error('Stale data');
          } else if (snapshotValue?.version! > dataVersion) {
            InMemoryDb.set(key, snapshotValue?.value!);
          }
        } else {
          InMemoryDb.set(key, snapshotValue?.value!);
        }
      });

      this.snapshot = undefined;

      console.log('Commit result: ',InMemoryDb.getData());
    } else {
      throw new Error('Transaction not found');
    }
  };
  rollback = (): void => {
    this.snapshot = undefined;
    console.log('Rollback result: ',InMemoryDb.getData());
  };

}

export default Client;