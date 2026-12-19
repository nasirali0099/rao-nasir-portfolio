import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE orders (id INTEGER PRIMARY KEY, store INTEGER, status TEXT, cents INTEGER);
WITH RECURSIVE numbers(n) AS (VALUES(1) UNION ALL SELECT n+1 FROM numbers WHERE n<50000)
INSERT INTO orders SELECT n,n%101,CASE WHEN n%4=0 THEN 'refunded' ELSE 'paid' END,n%9999 FROM numbers;`);
function report(){
  const sql = 'SELECT id,cents FROM orders WHERE store=? AND status=? ORDER BY id DESC LIMIT 20';
  const plan=db.prepare('EXPLAIN QUERY PLAN '+sql).all(24,'paid').map(x=>x.detail).join(' ');
  const rows=db.prepare(sql).all(24,'paid');
  return {plan,rows};
}
const before=report();
db.exec('CREATE INDEX report_lookup ON orders(store,status,id DESC,cents)');
const after=report();
assert.equal(after.rows.length,20);
assert.deepEqual(after.rows,before.rows);
assert.match(after.plan,/report_lookup/);
console.log(before.plan,'=>',after.plan,'· same 20 results');
