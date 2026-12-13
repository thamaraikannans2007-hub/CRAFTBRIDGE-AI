import json
from io import BytesIO
from unittest.mock import MagicMock, Mock

from django.test import SimpleTestCase, override_settings
from PIL import Image

from .huggingface_spaces import HuggingFaceSpaceClient


class HuggingFaceSpaceClientTests(SimpleTestCase):
    @staticmethod
    def png_bytes():
        buffer = BytesIO()
        Image.new("RGB", (12, 10), color="blue").save(buffer, format="PNG")
        return buffer.getvalue()

    @staticmethod
    def response(*, body=None, lines=None, content=None, content_type="application/json"):
        response = MagicMock()
        response.status_code = 200
        response.headers = {"Content-Type": content_type}
        response.json.return_value = body
        response.iter_lines.return_value = lines or []
        response.iter_content.return_value = [content] if content else []
        response.__enter__.return_value = response
        response.__exit__.return_value = False
        return response

    @override_settings(HF_TOKEN="server-only-test-token")
    def test_gradio_queue_submission_and_result_download(self):
        result_bytes = self.png_bytes()
        base_url = "https://test-owner-test-esrgan.hf.space"
        config = {
            "api_prefix": "/gradio_api",
            "dependencies": [{"api_name": "predict", "queue": True, "id": 2, "targets": [[11, "click"]]}],
        }
        info = {"named_endpoints": {"/predict": {"show_api": True, "parameters": [{}, {}]}}}
        completion = {
            "msg": "process_completed",
            "event_id": "remote-123",
            "success": True,
            "output": {"data": [{"url": f"{base_url}/gradio_api/file=/remote/enhanced.png", "path": "/remote/enhanced.png"}]},
        }
        responses = [
            self.response(body=config),
            self.response(body=info),
            self.response(body=[{"path": "/remote/original.png"}]),
            self.response(body={"event_id": "remote-123"}),
            self.response(body=config),
            self.response(lines=[b"event: message", f"data: {json.dumps(completion)}".encode()]),
            self.response(content=result_bytes, content_type="image/png"),
        ]
        client = HuggingFaceSpaceClient("test-owner/test-esrgan")
        client.session = Mock()
        client.session.get.side_effect = responses[0:2] + responses[4:]
        client.session.post.side_effect = responses[2:4]

        remote = client.submit(
            image_bytes=self.png_bytes(),
            filename="original.png",
            content_type="image/png",
            scale=2,
        )
        result = client.get_result(session_hash=remote.session_hash, event_id=remote.event_id, timeout_seconds=30)

        self.assertEqual(remote.event_id, "remote-123")
        self.assertEqual(len(remote.session_hash), 12)
        self.assertEqual(result.content, result_bytes)
        self.assertEqual(result.content_type, "image/png")
        self.assertEqual(result.job_id, "remote-123")
        self.assertTrue(all(call.kwargs["headers"].get("Authorization") == "Bearer server-only-test-token" for call in client.session.get.call_args_list))
        client.close()
