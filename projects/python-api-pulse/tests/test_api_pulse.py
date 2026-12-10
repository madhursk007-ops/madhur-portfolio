import json
import tempfile
import unittest
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from unittest.mock import MagicMock, patch
import urllib.error

from api_pulse import check_endpoint, load_targets, run_checks, write_report


class ApiPulseTests(unittest.TestCase):
    def test_load_targets_validates_configuration(self):
        with tempfile.TemporaryDirectory() as directory:
            config = Path(directory) / "targets.json"
            config.write_text(json.dumps({"targets": [{"name": "local", "url": "https://localhost"}]}))
            self.assertEqual(load_targets(config)[0]["name"], "local")

    def test_load_targets_rejects_invalid_url(self):
        with tempfile.TemporaryDirectory() as directory:
            config = Path(directory) / "targets.json"
            config.write_text(json.dumps({"targets": [{"name": "bad", "url": "file:///tmp"}]}))
            with self.assertRaises(ValueError):
                load_targets(config)

    @patch("api_pulse.urllib.request.urlopen")
    def test_successful_response_is_healthy(self, mocked_open):
        response = MagicMock()
        response.status = 204
        response.__enter__.return_value = response
        mocked_open.return_value = response
        result = check_endpoint("unit", "https://unit.test")
        self.assertTrue(result.healthy)
        self.assertEqual(result.status_code, 204)
        self.assertIsNone(result.error)

    @patch("api_pulse.urllib.request.urlopen")
    def test_http_error_is_unhealthy(self, mocked_open):
        mocked_open.side_effect = urllib.error.HTTPError("https://unit.test", 503, "Unavailable", {}, None)
        result = check_endpoint("unit", "https://unit.test")
        self.assertFalse(result.healthy)
        self.assertEqual(result.status_code, 503)

    def test_timeout_must_be_positive(self):
        with self.assertRaises(ValueError):
            check_endpoint("unit", "https://unit.test", 0)

    def test_report_contains_summary(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "report.json"
            results = run_checks.__annotations__  # ensure public function is importable
            write_report([], output)
            payload = json.loads(output.read_text())
            self.assertEqual(payload["summary"]["total"], 0)
            self.assertEqual(payload["checks"], [])


if __name__ == "__main__":
    unittest.main()
