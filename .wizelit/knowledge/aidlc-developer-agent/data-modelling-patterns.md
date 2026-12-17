# Data Modelling Patterns

Guidance for designing data models across relational and NoSQL databases, with emphasis on single-table design for key-value and wide-column stores (for example Amazon DynamoDB, Azure Cosmos DB, Google Cloud Bigtable, Apache Cassandra).

## Relational vs NoSQL — When to Choose

| Factor | Relational (managed PostgreSQL/MySQL) | NoSQL (key-value / document) |
|--------|------------------------|------------------|
| Access patterns | Ad-hoc, complex joins | Known, predictable queries |
| Consistency | Strong ACID transactions | Eventual by default, optional strong |
| Scale model | Vertical (read replicas for reads) | Horizontal, automatic partitioning |
| Schema | Fixed, enforced at DB level | Flexible, enforced in application |
| Cost model | Instance-hours | Request-based (on-demand) or provisioned |

Choose relational when you need complex reporting, ad-hoc queries, or multi-table transactions. Choose a key-value or document store when access patterns are well-defined, you need single-digit-ms latency at any scale, or you want minimal operational overhead from a serverless managed service.

## Normalization Forms (Relational)

- **1NF**: Eliminate repeating groups; every column holds atomic values.
- **2NF**: Remove partial dependencies; every non-key column depends on the full primary key.
- **3NF**: Remove transitive dependencies; non-key columns depend only on the primary key, not on other non-key columns.
- **BCNF**: Every determinant is a candidate key.
- Normalize to 3NF for transactional systems. Denormalize selectively for read-heavy workloads (materialized views, read replicas).

## Single-Table Design (Key-Value Stores)

Single-table design stores multiple entity types in one table using overloaded partition and sort keys.

**Process**:
1. List all entities and their relationships (user, order, order-item, payment).
2. Document every access pattern with the query it must serve.
3. Design PK/SK patterns to satisfy those queries. Use prefixes: `PK=USER#123`, `SK=ORDER#2024-01-15#456`.
4. Use secondary indexes to support additional access patterns (inverted index, sparse index).

**Key Design Rules**:
- Partition key should distribute load evenly; avoid hot partitions.
- Sort key enables range queries and hierarchical data (`SK BEGINS_WITH 'ORDER#'`).
- Use composite sort keys for multi-level queries: `SK=STATUS#pending#DATE#2024-01-15`.
- Store item collections (1:N relationships) under the same partition key for transactional writes.

## Entity-Relationship Modelling

- Start with a conceptual ER diagram: entities, attributes, relationships (1:1, 1:N, M:N).
- For M:N relationships in a key-value store, use an adjacency list pattern: the relationship itself is an item with `PK=ENTITY_A#id`, `SK=ENTITY_B#id`.
- For relational databases, use a join table with foreign keys to both sides.
- Document cardinality and optionality; they drive schema decisions.

## Index Design

**Key-value secondary indexes** (names vary by store, for example DynamoDB GSIs and LSIs, Cosmos DB composite indexes, Cassandra materialized views):
- Global-style index: Different partition key; usually eventually consistent. Use for alternate query patterns.
- Local-style index: Same partition key, different sort key; may support strong consistency. Often must be defined at table creation.
- Keep the number of secondary indexes small (single digits); each consumes additional write capacity.
- Use sparse indexes (only items with the indexed attribute appear) for filtered queries.

**Relational B-tree Indexes**:
- Index columns that appear in WHERE, JOIN, and ORDER BY clauses.
- Use composite indexes for multi-column queries; put the most selective column first.
- Avoid over-indexing; each index slows writes and consumes storage.
- Use EXPLAIN to validate query plans use the intended index.

## Schema Versioning

- Add a `schemaVersion` attribute to every item (key-value/document) or a `schema_version` column (relational).
- Application code handles backward-compatible reads across versions.
- For relational, use migration tools (Flyway, Liquibase) with numbered, idempotent scripts.
- Never drop columns in production without a deprecation period; add new columns as nullable first.

## Data Migration Strategies

- **Dual-write**: Write to old and new stores simultaneously during transition. Complex but zero-downtime.
- **ETL batch migration**: Export, transform, load. Use for one-time moves with a maintenance window.
- **Change data capture (CDC)**: Stream changes from source to target (the database's change stream or a log-based CDC tool such as Debezium). Best for live migrations.
- Always run migration with a dry-run/validation pass before committing. Compare row counts and checksums.
