
import { OriginalData, OriginalDataValue } from './types';

class InMemoryDb {
  private static instance: InMemoryDb | undefined = undefined;

  private data: OriginalData = {};

  public static getInstance = (): InMemoryDb => {
    if (!this.instance) {
      this.instance = new InMemoryDb();
    }
    return this.instance;
  };

  public static getData = (): OriginalData => {
    return InMemoryDb.getInstance().data;
  };

  public static has = (key: string): boolean => {
    return Object(InMemoryDb.getData()).hasOwnProperty(key);
  };

  public static get = (key: string): OriginalDataValue | undefined => {
    if (InMemoryDb.has(key)) {
      return this.instance!.data[key] ?? undefined;
    }
    return undefined;
  };

  public static set = (key: string, value: string): void => {
    if (!InMemoryDb.has(key)) {
      this.instance!.data[key] = [value];
    } else {
      this.instance!.data[key]!.push(value);
    }
  };

  public static delete = (key: string): boolean => {
    if (this.instance!.data[key]) {
      const dataKeyLength = this.instance!.data[key].length;
      this.instance!.data[key][dataKeyLength - 1] = null;
      return true;
    } else {
      return false;
    }
  };

  public static clear = (): void => {
    if (this.instance) {
      this.instance.data = {};
    }
  };

  public static get_at = (key: string, timestamp: number): string | null => {
    if (this.instance!.data[key]) {
      return this.instance!.data[key][timestamp - 1] ?? null;
    }
    return null;
  };
}

export default InMemoryDb;