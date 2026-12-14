A slow Laravel page can have one expensive query or dozens of individually quick queries. Start with the complete request. Record its latency, query count, and the normalized SQL patterns that account for most database time. Reproduce a representative case on a safe environment using production-like row counts and data distribution.

## Inspect the plan for the real query

Run `EXPLAIN` with representative bound values. Look at the chosen key, access type, estimated rows, and whether the engine needs additional sorting. MySQL can choose different plans for different data distributions. A large scan on a selective query deserves investigation, while a scan on a small table may cost less than an index lookup.

For example, an operations screen may page through settled payments for a single merchant:

```sql
EXPLAIN
SELECT id, amount, created_at
FROM payment_attempts
WHERE merchant_id = 42 AND status = 'settled'
ORDER BY created_at DESC, id DESC
LIMIT 50;
```

## Compare an index to a query change

A candidate index follows the equality predicates and then the ordering columns:

```sql
CREATE INDEX payment_attempts_merchant_status_date
    ON payment_attempts (merchant_id, status, created_at, id);
```

This is a candidate for the example query. Compare plans and runtime on realistic data before committing to it. Additional indexes add storage, consume cache, and increase write costs. Look for overlapping indexes and check what other queries depend on them.

If the page runs a query per row, measure eager loading or batching before adding indexes. If pagination scans increasingly large offsets, consider a cursor with a stable tie-breaker such as the ordered timestamp and ID. Preserve the application’s filtering and ordering behavior when changing the query.

## Record actual work and release carefully

On a safe environment, use `EXPLAIN ANALYZE` on the read query to compare actual work with the estimates. It executes the statement, so scope test data and workload accordingly. Record response latency, rows examined, and the impact on write-heavy traffic. Select a deployment window and migration method appropriate to the table size and database version.

After release, compare query execution and application latency with the baseline. Keep a rollback path for both the query change and the database migration, and confirm another workflow has not slowed down.

See the [MySQL EXPLAIN reference](https://dev.mysql.com/doc/refman/8.4/en/explain.html) for the exact output and supported options.

See the [RepairDesk case study’s MySQL and API contributions](/work/repairdesk/#contribution) for the schema work that supported POS and marketplace workflows.
