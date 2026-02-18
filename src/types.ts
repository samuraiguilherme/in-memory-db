export type Key = string;
export type Value = string | null;
export type Version = number;
export type SnapshotValue = {
  value: Value,
  version: Version
};
export type OriginalDataValue = Array<Value | null>;
export type OriginalData = Record<Key, OriginalDataValue>;
export type SnapshotData = Record<Key, SnapshotValue>;
export type Transaction = string;