import { fork } from "child_process";
import InMemoryDb from './in-memory-db';
import Snapshot from './snapshot';

class Client {
  private snapshot: Snapshot | undefined = undefined;
  private childProcess: any = null;

  constructor() {
    try {
      this.childProcess = fork('./dist/worker.js');
      
      this.childProcess.on('error', (error: Error) => {
        console.error('Child process error:', error);
      });
      
      this.childProcess.on('exit', (code: number, signal: string) => {
        console.log(`Child process exited with code ${code} and signal ${signal}`);
      });
    } catch (error) {
      console.warn('Failed to spawn child process, falling back to direct operations:', error);
    }
  }

  get = (key: string): Promise<string | null> | string | null => {
    if (this.snapshot) {
      const snapshot = this.snapshot;
      return new Promise(resolve => {
        resolve(snapshot.get(key)?.value ?? null);
      })
    }
    
    if (this.childProcess) {
      return new Promise((resolve) => {
        this.childProcess.send({ type: 'get', key });
        this.childProcess.once('message', (response: any) => {
          resolve(response.value);
        });
      });
    }
    
    const history = InMemoryDb.get(key);
    return new Promise(resolve => {
      resolve(history?.at(history.length - 1) ?? null)
    });
  };

  set = (key: string, value: string): void => {
    if (this.snapshot) {
      this.snapshot.set(key, value);
    } else {
      if (this.childProcess) {
        this.childProcess.send({ type: 'set', key, value });
      } else {
        InMemoryDb.set(key, value);
      }
    }
  };

  delete = (key: string): Promise<boolean> | boolean => {
    if (this.snapshot) {
      const snapshot = this.snapshot;
      return new Promise(resolve => {
        snapshot.delete(key);
        resolve(true);
      })
    } else {
      if (this.childProcess) {
        return new Promise((resolve) => {
          this.childProcess.send({ type: 'delete', key });
          this.childProcess.once('message', () => {
            resolve(true);
          });
        });
      } else {
        return new Promise(resolve => {
          InMemoryDb.delete(key);
          resolve(true);
        });
      }
    }
  };

  get_at = (key: string, timestamp: number): Promise<string | null> | string | null => {
    if (this.childProcess) {
      return new Promise((resolve) => {
        this.childProcess.send({ type: 'get_at', key, timestamp });
        this.childProcess.once('message', (response: any) => {
          resolve(response.value);
        });
      });
    }
    
    return new Promise(resolve => {
      resolve(InMemoryDb.get_at(key, timestamp))
    });
  };

  begin = (): void => {
    if (this.snapshot) {
      throw new Error('Transaction already in progress');
    }
    this.snapshot = new Snapshot(InMemoryDb.getData());
  };

  commit = (): void => {
    if (!this.snapshot) {
      throw new Error('Transaction not found');
    }

    const currentData = InMemoryDb.getData();
    const snapshotData = this.snapshot.getSnapshot();

    // Check for stale data - compare versions
    for (const key in snapshotData) {
      const snapshotValue = snapshotData[key];
      const currentValue = currentData[key];

      if (currentValue && currentValue.length > snapshotValue!.version) {
        throw new Error('Stale data');
      }
    }

    // Apply changes from snapshot
    for (const key in snapshotData) {
      const snapshotValue = snapshotData[key];
      if (snapshotValue?.value === null) {
        InMemoryDb.delete(key);
      } else {
        InMemoryDb.set(key, snapshotValue!.value);
      }
    }

    this.snapshot = undefined;
  };

  rollback = (): void => {
    this.snapshot = undefined;
  };
  
  // Method to gracefully shutdown the child process
  close = (): void => {
    if (this.childProcess) {
      this.childProcess.kill();
      this.childProcess = null;
    }
  };
}

export default Client;
