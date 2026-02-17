class InMemoryDb {
  private data: Record<string, string> = {};
  
  set = (key: string, value: string): void => {
    if (this.data[key]) {
      throw new Error(`${key} already exists.`);
    } else {
      this.data[key] = value;
    }
  };
  get = (key: string): string | null => {
    return this.data[key] ?? null;
  }
  delete = (key: string): boolean => {
    if (this.data[key]) {
      delete this.data[key];
      return true;
    }
    return false;
  }
}

export default InMemoryDb;