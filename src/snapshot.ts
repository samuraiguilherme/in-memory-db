import { OriginalData, SnapshotData, SnapshotValue } from "./types";

class Snapshot {
  private snapshot: SnapshotData = {};

  constructor(originalData: OriginalData) {
    Object.keys(originalData).forEach(key => {
      if (originalData[key]?.length) {
        this.snapshot[key] = {
          value: originalData[key][originalData[key].length - 1] ?? null,
          version: originalData[key].length
        }
      }
    });
  }

  getSnapshot = (): SnapshotData => {
    return this.snapshot;
  }
  
  get = (key: string): SnapshotValue | null => {
    return this.snapshot[key] ?? null;
  };
  set = (key: string, value: string): void => {
    if (!this.snapshot[key]) {
      this.snapshot[key] = {
        value,
        version: 1
      };
    } else {
      this.snapshot[key].value = value;
      this.snapshot[key].version++;
    }
  };
  delete = (key: string): boolean => {
    if (this.snapshot[key]) {
        this.snapshot[key].value = null;
        this.snapshot[key].version++;
        return true;
      } else {
        return false;
      }
  };
}

export default Snapshot;