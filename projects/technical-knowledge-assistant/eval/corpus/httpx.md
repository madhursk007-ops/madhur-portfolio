# HTTPX reference notes
Source: https://www.python-httpx.org/advanced/clients/
Curated evaluation corpus based on the official HTTPX documentation. Each passage has a stable ID.

[[H01]] Client instances. HTTPX Client provides connection pooling and can be shared between requests. Reusing a client avoids repeatedly establishing connections and can improve efficiency.

[[H02]] Top-level calls. The top-level httpx.get() and related functions are convenient for one-off requests. They do not provide the same connection-pooling benefits as reusing a Client instance.

[[H03]] Context manager. A Client can be used with a with statement. Exiting the context manager closes the client and releases its underlying connections.

[[H04]] Shared configuration. Client-level configuration such as headers, cookies, authentication, and base_url can be applied to requests made through that client.

[[H05]] Timeouts. HTTPX applies a default timeout to network operations. A timeout can be configured globally on the Client or overridden for an individual request.

[[H06]] Mock transport. HTTPX provides MockTransport to route requests to a custom handler instead of making real network calls. This is useful for deterministic tests of code that uses an HTTPX client.
