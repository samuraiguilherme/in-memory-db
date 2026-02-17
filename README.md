Below is a **polished take-home assignment version**, written in the style used by **OpenAI / top-tier AI infrastructure teams**. It is intentionally explicit, time-boxed, and evaluation-driven, while leaving room for judgment calls.

You can copy-paste this as-is and send it to candidates.

---

# Take-Home Assignment — In-Memory Database

## Overview

This assignment evaluates your ability to:

* Write clean, correct code
* Evolve a system as requirements change
* Make sound system design decisions
* Communicate tradeoffs clearly

You will build a small **in-memory database** that grows in capability over three steps.
Each step builds directly on the previous one.

This is **not** a trick assignment. We care more about **clarity and reasoning** than completeness or over-engineering.

---

## Logistics

* **Time expectation**: ~3–5 hours total
* **Language**: Any
* **Submission**:

  * Source code
  * A short `README.md` explaining your design decisions
* **Allowed**:

  * Standard libraries
  * Simple test frameworks
* **Not allowed**:

  * External databases
  * Existing KV-store libraries

---

## Step 1 — Core In-Memory Store

### Problem

Implement an in-memory key–value store with the following API:

```text
set(key: string, value: string) -> void
get(key: string) -> string | null
delete(key: string) -> boolean
```

### Requirements

* Keys and values are strings
* `get` returns `null` if the key does not exist
* `delete` returns `true` if the key existed, otherwise `false`
* Average-case **O(1)** for all operations

### Example

```text
set("a", "1")
get("a")      -> "1"
delete("a")   -> true
get("a")      -> null
```

### What to Submit

* Implementation
* Minimal tests covering edge cases

---

## Step 2 — Versioning & Historical Reads

Your database must now support **time-travel queries**.

### New API

```text
get_at(key: string, timestamp: int) -> string | null
```

Each `set` or `delete` operation is associated with a **monotonically increasing timestamp**.

### Semantics

* `get_at` returns the value of the key *at that time*
* If the key didn’t exist at that timestamp, return `null`
* Deletes must be reflected historically

### Example

```text
set("a", "1")      // t=1
set("a", "2")      // t=2
delete("a")        // t=3

get_at("a", 1) -> "1"
get_at("a", 2) -> "2"
get_at("a", 3) -> null
get("a")       -> null
```

### Constraints

* Reads are much more frequent than writes
* You may not recompute state by replaying all operations per call
* Memory is finite but reasonably large

### What to Submit

* Extended implementation
* Tests for historical correctness
* README section explaining:

  * Data model
  * Time & space complexity
  * How Step 1 influenced your design

---

## Step 3 — Transactions, Concurrency & Durability (Design-Heavy)

This step is primarily about **system design**, not code volume.

### New Capabilities

#### 1. Transactions

Support:

```text
begin()
set(...)
delete(...)
commit() | rollback()
```

* Reads inside a transaction must see their own writes
* Uncommitted changes must not be visible outside the transaction

#### 2. Concurrency

Assume:

* Multiple concurrent readers and writers
* No global lock allowed
* Consistency guarantees must be explicit (e.g. snapshot isolation)

#### 3. Durability (Design Only)

* Database is still in-memory
* On process crash, data *may* be restored
* You do **not** need to implement persistence, only design it

### What to Submit

* Either:

  * A partial implementation **or**
  * A design-only solution
* A detailed README section covering:

  * Transaction model
  * Concurrency strategy
  * How historical reads (`get_at`) continue to work
  * Tradeoffs and alternatives you considered
  * How you would garbage-collect old versions
  * How persistence would integrate (e.g. WAL, snapshots)

---

## Evaluation Criteria

We evaluate submissions holistically:

### Code Quality

* Correctness
* Readability
* Test coverage
* Sensible abstractions

### Design Judgment

* Appropriate data structures
* Reasonable complexity
* Avoidance of premature optimization
* Ability to evolve a system cleanly

### Communication

* Clear explanations
* Honest tradeoff analysis
* Explicit assumptions

---

## Notes to Candidates

* You do **not** need to complete everything to pass
* A well-reasoned partial solution is better than a rushed full one
* We value simplicity backed by insight
