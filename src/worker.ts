import InMemoryDb from './in-memory-db';

// Listen for messages from parent process
process.on('message', (message: any) => {
  let response: any = {};
  
  switch (message.type) {
    case 'get':
      const history = InMemoryDb.get(message.key);
      response = { value: history?.at(history.length - 1) ?? null };
      break;
      
    case 'set':
      InMemoryDb.set(message.key, message.value);
      response = { success: true };
      break;
      
    case 'delete':
      InMemoryDb.delete(message.key);
      response = { success: true };
      break;
      
    case 'get_at':
      response = { value: InMemoryDb.get_at(message.key, message.timestamp) };
      break;
      
    case 'clear':
      InMemoryDb.clear();
      response = { success: true };
      break;
      
    default:
      response = { error: 'Unknown message type' };
  }
  
  process.send?.(response);
});