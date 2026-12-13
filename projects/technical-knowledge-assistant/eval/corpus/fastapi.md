# FastAPI reference notes
Source: https://fastapi.tiangolo.com/tutorial/
Curated evaluation corpus based on the official FastAPI tutorial. Each passage has a stable ID.

[[F01]] Request bodies. FastAPI reads request bodies declared with Pydantic models, validates the incoming data, and makes the parsed model available to the path operation function. A request body is commonly used with POST, PUT, PATCH, or DELETE operations.

[[F02]] Path and query parameters. Parameters declared in the route path are path parameters. Function parameters not included in the path and not declared as request bodies are interpreted as query parameters when their types and defaults indicate that role.

[[F03]] Response models. A response_model declares the shape of the response. FastAPI validates, documents, converts, and filters returned data to the declared model, which can prevent private fields from being included in API output.

[[F04]] Dependency injection. A dependency is declared with Depends. FastAPI calls the dependency and injects its result into the path operation or another dependency. Dependencies can be shared across routes and can themselves declare sub-dependencies.

[[F05]] Error responses. Raise HTTPException to return an HTTP error response from a path operation or dependency. Set status_code and detail to communicate the error; execution stops at the point where the exception is raised.

[[F06]] Background tasks. BackgroundTasks can schedule work to run after the response has been sent. It is suitable for small tasks such as sending a notification; heavy computation may need a separate task queue.
