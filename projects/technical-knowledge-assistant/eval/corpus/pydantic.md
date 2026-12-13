# Pydantic reference notes
Source: https://docs.pydantic.dev/latest/concepts/models/
Curated evaluation corpus based on the official Pydantic documentation. Each passage has a stable ID.

[[P01]] Model declaration. A Pydantic model is a class that inherits from BaseModel. Model fields are defined using type annotations, and Pydantic uses them to parse and validate input data.

[[P02]] Validation. When a model is created, Pydantic validates the provided data against the field types and constraints. Successful validation produces a model instance whose fields conform to the declared schema.

[[P03]] Required and optional fields. A field without a default value is required. A field with a default value is not required at construction time. An annotation such as str | None allows None but does not by itself make the field optional; a default is needed to make it non-required.

[[P04]] Field constraints. Field() can attach metadata and constraints to a field, including minimum or maximum string length, numeric bounds, descriptions, and examples. Constraints are checked during validation.

[[P05]] Serialization. model_dump() converts a model instance into a Python dictionary. Serialization options can control which fields are included or excluded and whether unset or default-valued fields are omitted.

[[P06]] Nested models. A model field can use another Pydantic model as its type. Pydantic validates nested input recursively and represents the nested value as an instance of the nested model.
