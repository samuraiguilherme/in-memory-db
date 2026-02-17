import InMemoryDb from "./in-memory-db";

const db = new InMemoryDb();

// Part 1
// db.set("a", "1");
// console.log(db.get('a'));    // -> "1"
// console.log(db.delete('a')); // -> true
// console.log(db.get('a'));    // -> null

// Part 2
db.set("a", "1")      // t=1
db.set("a", "2")      // t=2
db.delete("a")        // t=3

console.log(db.get_at("a", 1)) // -> "1"
console.log(db.get_at("a", 2)) // -> "2"
console.log(db.get_at("a", 3)) // -> null
console.log(db.get("a"))       // -> null