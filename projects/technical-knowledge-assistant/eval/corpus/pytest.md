# pytest reference notes
Source: https://docs.pytest.org/en/stable/how-to/fixtures.html
Curated evaluation corpus based on the official pytest documentation. Each passage has a stable ID.

[[T01]] Fixtures. A fixture is a function marked with @pytest.fixture. Tests request fixtures by naming them as function arguments, and pytest runs the fixture and passes its returned value to the test.

[[T02]] Fixture scope. The scope controls how often a fixture is created. Common scopes are function, class, module, package, and session. Function scope is the default and creates a fresh fixture value for each test function.

[[T03]] Parametrization. @pytest.mark.parametrize runs the same test function multiple times with different argument values. It is useful for checking several input and expected-output combinations without duplicating test code.

[[T04]] Temporary paths. The tmp_path fixture provides a unique pathlib.Path temporary directory for each test function. Tests can write files there without sharing persistent test data.

[[T05]] Monkeypatch. The monkeypatch fixture safely changes attributes, dictionary items, environment variables, or import paths during a test. Pytest restores the changes after the requesting test or fixture finishes.

[[T06]] Assertions. pytest uses ordinary Python assert statements and provides assertion introspection when an assertion fails. Tests can therefore express expected conditions directly with assert.
