class InMemoryDb {
  private data: Record<string, Array<string | null>> = {};
  
  get = (key: string): string | null => {
    if (this.data[key]) {
      return this.data[key][this.data[key].length] ?? null;
    }
    return null;
  };
  set = (key: string, value: string): void => {
    if (!this.data[key]) {
      this.data[key] = [value];
    } else {
      this.data[key].push(value);
    }
  };
  delete = (key: string): boolean => {
    if (this.data[key]) {
      const dataKeyLength = this.data[key].length;
      this.data[key][dataKeyLength] = null;
      return true;
    } else {
      return false;
    }
  };
  get_at = (key: string, timestamp: number): string | null => {
    if (this.data[key]) {
      return this.data[key][timestamp - 1] ?? null;
    }
    return null;
  };
}

export default InMemoryDb;