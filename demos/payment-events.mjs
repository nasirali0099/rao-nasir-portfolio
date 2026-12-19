import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';

// Only normalized sandbox events belong here. Authentication is upstream.
const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE events(id TEXT PRIMARY KEY, order_id TEXT, kind TEXT);
CREATE TABLE orders(id TEXT PRIMARY KEY, state TEXT);
INSERT INTO orders VALUES('order-7','pending');`);
function record(id, order, kind) {
  if(!id || !order || !['paid','refunded'].includes(kind)) throw Error('Invalid event');
  db.exec('BEGIN IMMEDIATE');
  try {
    const previous = db.prepare('SELECT * FROM events WHERE id=?').get(id);
    if(previous && (previous.order_id !== order || previous.kind !== kind)) throw Error('Conflicting event');
    const state = db.prepare('SELECT state FROM orders WHERE id=?').get(order)?.state;
    if(!state) throw Error('Unknown order');
    db.prepare('INSERT OR IGNORE INTO events VALUES(?,?,?)').run(id,order,kind);
    // Full refunds are terminal, including when the payment notification arrives late.
    const next = state === 'refunded' ? state : kind;
    if(state !== next) db.prepare('UPDATE orders SET state=? WHERE id=?').run(next,order);
    db.exec('COMMIT');
    return next;
  } catch(e) { db.exec('ROLLBACK'); throw e; }
}
assert.equal(record('a','order-7','paid'),'paid');
assert.equal(record('a','order-7','paid'),'paid');
assert.throws(()=>record('a','order-7','refunded'),/Conflicting/);
assert.throws(()=>record('bad','unknown','paid'),/Unknown/);
assert.equal(record('b','order-7','refunded'),'refunded');
assert.equal(record('c','order-7','paid'),'refunded');
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM events').get().n,3);
console.log('PASS · replay, rollback and late payments');
