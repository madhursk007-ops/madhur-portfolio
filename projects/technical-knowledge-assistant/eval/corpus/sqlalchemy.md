# SQLAlchemy reference notes
Source: https://docs.sqlalchemy.org/en/20/orm/session_basics.html
Curated evaluation corpus based on the official SQLAlchemy 2.0 documentation. Each passage has a stable ID.

[[S01]] Engine. An Engine is the starting point for a SQLAlchemy database connection and connection pool. It is typically created once for a particular database URL and is shared by an application.

[[S02]] Session. The Session is the primary interface for ORM persistence operations. It manages a unit of work and maintains an identity map for objects loaded or associated with it.

[[S03]] Transaction commit. Session.commit() flushes pending changes and commits the current database transaction. If the transaction cannot be committed, an error is raised and the transaction must be handled appropriately.

[[S04]] Rollback. Session.rollback() rolls back the current database transaction and releases the transaction's pending changes. It is commonly used after a flush or commit failure before the session is used again.

[[S05]] Flush. Session.flush() sends pending INSERT, UPDATE, and DELETE statements to the database within the current transaction. A flush does not commit the transaction.

[[S06]] Context management. A Session can be used as a context manager so that it is closed when the block exits. Transaction context patterns can also commit on successful completion and roll back when an exception occurs.
