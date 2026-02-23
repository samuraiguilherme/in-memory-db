import Client from "./client";
import InMemoryDb from "./in-memory-db";

describe('Database Transaction Flow', () => {
  let client: Client;

  beforeEach(() => {
    client = new Client();
    InMemoryDb.clear();
  });

  describe('Transaction Lifecycle', () => {
    test('begin() creates a snapshot correctly', async () => {
      client.set('key1', 'value1');
      client.begin();
      
      expect(await client.get('key1')).toBe('value1');
      expect(await client.get('nonexistent')).toBeNull();
    });

    test('commit() applies changes and clears snapshot', async () => {
      client.begin();
      client.set('key1', 'value1');
      client.commit();
      
      expect(await client.get('key1')).toBe('value1');
      expect(await client.get('nonexistent')).toBeNull();
      expect(() => client.commit()).toThrow('Transaction not found');
    });

    test('rollback() discards changes and clears snapshot', async () => {
      client.set('key1', 'original');
      client.begin();
      client.set('key1', 'modified');
      client.rollback();
      
      expect(await client.get('key1')).toBe('original');
      expect(() => client.commit()).toThrow('Transaction not found');
    });
  });

  describe('Data Consistency', () => {
    test('operations within transactions don\'t affect main database until commit', async () => {
      client.begin();
      client.set('key1', 'value1');
      
      expect(await client.get('key1')).toBe('value1');
      expect(InMemoryDb.get('key1')).toBeUndefined();
      
      client.commit();
      expect(InMemoryDb.get('key1')).toBeDefined();
    });

    test('operations outside transactions work immediately', async () => {
      client.set('key1', 'value1');
      expect(await client.get('key1')).toBe('value1');
      expect(InMemoryDb.get('key1')).toBeDefined();
    });

    test('get_at() returns correct historical values', async () => {
      client.set('key1', 'v1');
      const timestamp1 = InMemoryDb.get('key1')!.length;
      
      client.set('key1', 'v2');
      const timestamp2 = InMemoryDb.get('key1')!.length;
      
      expect(await client.get_at('key1', timestamp1)).toBe('v1');
      expect(await client.get_at('key1', timestamp2)).toBe('v2');
    });
    
    test('get_at() returns correct historical values again', async () => {
      client.set('key1', 'v1');
      client.begin();
      client.set('key1', 'v2');
      
      client.commit();
      
      client.begin();
      client.set('key1', 'v3');
      client.commit();

      const timestamp = InMemoryDb.get('key1')!.length;
      
      expect(await client.get_at('key1', timestamp)).toBe('v3');
    });
  });

  describe('Error Handling', () => {
    test('commit() throws \'Transaction not found\' when no active transaction', () => {
      expect(() => client.commit()).toThrow('Transaction not found');
    });

    test('rollback() handles no active transaction gracefully', () => {
      expect(() => client.rollback()).not.toThrow();
    });
    
    test('rollback preserves external changes', async () => {
      client.set('key1', 'v1');
      client.begin();
      client.set('key1', 'v2');
      
      const client2 = new Client();
      client2.set('key1', 'external');
      
      client.rollback();
      expect(await client.get('key1')).toBe('v1');
      expect(await client2.get('key1')).toBe('external');
    });
  });

  describe('Edge Cases', () => {
    test('multiple begin() calls without commit/rollback', () => {
      client.begin();
      client.set('key1', 'v1');
      
      expect(() => client.begin()).toThrow();
    });

    test('commit after rollback', () => {
      client.begin();
      client.set('key1', 'v1');
      client.rollback();
      
      expect(() => client.commit()).toThrow('Transaction not found');
    });

    test('operations on non-existent keys', async () => {
      client.begin();
      client.set('newKey', 'value');
      client.commit();
      
      expect(await client.get('newKey')).toBe('value');
    });

    test('concurrent transaction scenarios', async () => {
      client.set('sharedKey', 'initial');
      
      client.begin();
      client.set('sharedKey', 'txn1');
      
      const client2 = new Client();
      client2.set('sharedKey', 'txn2');
      
      expect(await client.get('sharedKey')).toBe('txn1');
      expect(await client2.get('sharedKey')).toBe('txn2');
      
      client.commit();
      expect(await client.get('sharedKey')).toBe('txn1');
      expect(await client2.get('sharedKey')).toBe('txn2');
      
      expect(() => client2.commit()).toThrow('Stale data');
      expect(await client2.get('sharedKey')).toBe('txn1');
      expect(await client2.get('sharedKey')).toHaveProperty('transactionId');
      expect(await client2.get('sharedKey')).toHaveProperty('timestamp');
      expect(InMemoryDb.get('sharedKey')).toBeDefined();
    });
  });

  describe('Integration Tests', () => {
    test('complex transaction sequences matching the example in src/index.ts', async () => {
      client.set('key1', 'initial');
      
      client.begin();
      client.set('key1', 'txn1');
      client.set('key2', 'new');
      
      expect(await client.get('key1')).toBe('txn1');
      expect(await client.get('key2')).toBe('new');
      expect(await client.get('key1')).not.toBe('initial');
      
      client.commit();
      
      expect(await client.get('key1')).toBe('txn1');
      expect(await client.get('key2')).toBe('new');
    });

    test('mixed transactional and non-transactional operations', async () => {
      client.set('key1', 'outside');
      
      client.begin();
      client.set('key1', 'inside');
      client.set('key2', 'inside');
      
      expect(await client.get('key1')).toBe('inside');
      expect(await client.get('key2')).toBe('inside');
      
      client.commit();
      
      expect(await client.get('key1')).toBe('inside');
      expect(await client.get('key2')).toBe('inside');
    });
  });

  describe('Snapshot Behavior', () => {
    test('snapshot maintains correct version history', async () => {
      client.set('key1', 'v1');
      client.begin();
      client.set('key1', 'v2');
      
      expect(client.get('key1')).toBe('v2');
      
      client.commit();
      expect(await client.get('key1')).toBe('v2');
    });

    test('snapshot handles multiple keys correctly', async () => {
      client.begin();
      client.set('key1', 'v1');
      client.set('key2', 'v2');
      client.set('key3', 'v3');
      
      expect(await client.get('key1')).toBe('v1');
      expect(await client.get('key2')).toBe('v2');
      expect(await client.get('key3')).toBe('v3');
      
      client.commit();
      expect(await client.get('key1')).toBe('v1');
      expect(await client.get('key2')).toBe('v2');
      expect(await client.get('key3')).toBe('v3');
    });

    test('snapshot handles deletions correctly', async () => {
      client.set('key1', 'v1');
      client.begin();
      client.delete('key1');
      
      expect(await client.get('key1')).toBeNull();
      
      client.commit();
      expect(await client.get('key1')).toBeNull();
    });
  });
});