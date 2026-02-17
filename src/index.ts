import InMemoryDb from "./in-memory-db";

const db = new InMemoryDb();

db.set("a", "1");
console.log(db.get('a'));    // -> "1"
console.log(db.delete('a')); // -> true
console.log(db.get('a'));    // -> null
