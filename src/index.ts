import Client from "./client";

const db = new Client();

// Part 1
// db.set("a", "1");
// console.log(db.get('a'));    // -> "1"
// console.log(db.delete('a')); // -> true
// console.log(db.get('a'));    // -> null

// Part 2
// db.set("a", "1")      // t=1
// db.set("a", "2")      // t=2
// db.delete("a")        // t=3

// console.log(db.get_at("a", 1)) // -> "1"
// console.log(db.get_at("a", 2)) // -> "2"
// console.log(db.get_at("a", 3)) // -> null
// console.log(db.get("a"))       // -> null

// Part 3
db.set("a", "1")      // t=1
db.set("a", "2")      // t=2
db.delete("a")        // t=3
db.set("b", "1")      // t=1
db.set("b", "2")      // t=2
db.set("c", "1")      // t=1
db.set("c", "2")      // t=2
db.set("c", "3")      // t=3
db.set("c", "4")      // t=4
db.set("d", "1")      // t=1

db.begin();

db.set("a", "1")      // t=4
db.set("b", "3")      // t=3
db.set("c", "5")      // t=5
db.delete("c")        // t=6

// db.rollback();
db.commit();