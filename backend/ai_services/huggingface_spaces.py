"""Small server-side client for the two verified public Gradio Spaces."""

from __future__ import annotations

import json
import re
import time
from dataclasses import dataclass
from urllib.parse import quote, urljoin, urlparse
from uuid import uuid4

import requests
from django.conf import settings

from .providers import AIProviderError


CONNECT_TIMEOUT_SECONDS = 12
INFERENCE_TIMEOUT_SECONDS = 180
MAX_ENHANCED_IMAGE_BYTES = 50 * 1024 * 1024
SPACE_ID_PATTERN = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,95}/[A-Za-z0-9][A-Za-z0-9._-]{0,95}$")


@dataclass(frozen=True)
class SpaceImageResult:
    content: bytes
    content_type: str
    job_id: str


@dataclass(frozen=True)
class RemoteSpaceJob:
    event_id: str
    session_hash: str


def space_host(space_id: str) -> str:
    """Build the standard hf.space host from a Hub owner/Space identifier."""
    if not isinstance(space_id, str) or not SPACE_ID_PATTERN.fullmatch(space_id.strip()):
        raise AIProviderError(
            "provider_configuration",
            "The configured Hugging Face Space identifier is invalid.",
            503,
        )
    owner, name = space_id.strip().split("/", 1)
    slug = f"{owner}-{name}".lower().replace("_", "-")
    return f"https://{slug}.hf.space"


class HuggingFaceSpaceClient:
    """Submit one image to a Gradio queue and download its image result."""

    def __init__(self, space_id: str):
        self.space_id = space_id.strip() if isinstance(space_id, str) else ""
        self.base_url = space_host(self.space_id)
        self.headers = {"Accept": "application/json"}
        token = getattr(settings, "HF_TOKEN", "").strip()
        if token:
            self.headers["Authorization"] = f"Bearer {token}"
        self.session = requests.Session()

    def close(self) -> None:
        self.session.close()

    def submit(self, *, image_bytes: bytes, filename: str, content_type: str, scale: int | None) -> RemoteSpaceJob:
        config = self._get_json("/config")
        api_prefix = str(config.get("api_prefix", "")).rstrip("/")
        api_info_path = f"{api_prefix}/info" if api_prefix else "/info"
        api_info = self._get_json(api_info_path)
        endpoint = (api_info.get("named_endpoints") or {}).get("/predict")
        if not isinstance(endpoint, dict) or not endpoint.get("show_api", True):
            raise AIProviderError("provider_configuration", "The configured Space does not expose the verified image endpoint.", 503)

        parameters = endpoint.get("parameters", [])
        expected_parameter_count = 2 if scale is not None else 1
        if len(parameters) != expected_parameter_count:
            raise AIProviderError("provider_configuration", "The configured Space API no longer matches its verified image schema.", 503)

        dependency = next(
            (item for item in config.get("dependencies", []) if item.get("api_name") == "predict" and item.get("queue", True)),
            None,
        )
        if not isinstance(dependency, dict):
            raise AIProviderError("provider_configuration", "The configured Space has no queued image endpoint.", 503)
        try:
            function_index = int(dependency["id"])
            targets = dependency.get("targets") or []
            trigger_id = int(targets[0][0]) if targets and targets[0] else None
        except (KeyError, TypeError, ValueError, IndexError) as error:
            raise AIProviderError("provider_configuration", "The configured Space returned an invalid endpoint schema.", 503) from error

        path = self._upload_image(api_prefix, image_bytes, filename, content_type)
        session_hash = uuid4().hex[:12]
        file_data = {
            "path": path,
            "url": self._file_url(api_prefix, path),
            "orig_name": filename,
            "size": len(image_bytes),
            "mime_type": content_type,
            "is_stream": False,
            "meta": {"_type": "gradio.FileData"},
        }
        data = [file_data]
        if scale is not None:
            data.append(int(scale))

        queue_path = f"{api_prefix}/queue/join" if api_prefix else "/queue/join"
        queue_response = self._post_json(queue_path, {
            "data": data,
            "event_data": None,
            "fn_index": function_index,
            "trigger_id": trigger_id,
            "session_hash": session_hash,
        })
        event_id = queue_response.get("event_id")
        if not isinstance(event_id, str) or not event_id:
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space did not return an inference job ID.", 502)

        return RemoteSpaceJob(event_id=event_id, session_hash=session_hash)

    def get_result(self, *, session_hash: str, event_id: str, timeout_seconds: int = INFERENCE_TIMEOUT_SECONDS) -> SpaceImageResult:
        started_at = time.monotonic()
        config = self._get_json("/config")
        api_prefix = str(config.get("api_prefix", "")).rstrip("/")
        output = self._wait_for_result(api_prefix, session_hash, event_id, started_at, timeout_seconds)
        result_bytes, result_type = self._download_result(api_prefix, output)
        return SpaceImageResult(content=result_bytes, content_type=result_type, job_id=event_id)

    def _get_json(self, path: str) -> dict:
        try:
            response = self.session.get(
                f"{self.base_url}{path}",
                headers=self.headers,
                timeout=(CONNECT_TIMEOUT_SECONDS, CONNECT_TIMEOUT_SECONDS),
            )
        except requests.Timeout as error:
            raise AIProviderError("provider_timeout", "The Hugging Face Space did not respond in time.", 504) from error
        except requests.RequestException as error:
            raise AIProviderError("provider_unavailable", "The Hugging Face Space is temporarily unavailable.", 503) from error
        self._raise_for_status(response)
        try:
            payload = response.json()
        except ValueError as error:
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned invalid API metadata.", 502) from error
        if not isinstance(payload, dict):
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned invalid API metadata.", 502)
        return payload

    def _post_json(self, path: str, payload: dict) -> dict:
        headers = {**self.headers, "Content-Type": "application/json"}
        try:
            response = self.session.post(
                f"{self.base_url}{path}",
                headers=headers,
                json=payload,
                timeout=(CONNECT_TIMEOUT_SECONDS, CONNECT_TIMEOUT_SECONDS),
            )
        except requests.Timeout as error:
            raise AIProviderError("provider_timeout", "The Hugging Face Space did not accept the image request in time.", 504) from error
        except requests.RequestException as error:
            raise AIProviderError("provider_unavailable", "The Hugging Face Space is temporarily unavailable.", 503) from error
        self._raise_for_status(response)
        try:
            body = response.json()
        except ValueError as error:
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned an invalid job response.", 502) from error
        if not isinstance(body, dict):
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned an invalid job response.", 502)
        return body

    def _upload_image(self, api_prefix: str, image_bytes: bytes, filename: str, content_type: str) -> str:
        path = f"{api_prefix}/upload" if api_prefix else "/upload"
        try:
            response = self.session.post(
                f"{self.base_url}{path}",
                headers={key: value for key, value in self.headers.items() if key.lower() != "accept"},
                files={"files": (filename, image_bytes, content_type)},
                timeout=(CONNECT_TIMEOUT_SECONDS, CONNECT_TIMEOUT_SECONDS),
            )
        except requests.Timeout as error:
            raise AIProviderError("provider_timeout", "The image could not be uploaded to the Hugging Face Space in time.", 504) from error
        except requests.RequestException as error:
            raise AIProviderError("provider_unavailable", "The Hugging Face Space could not accept the image.", 503) from error
        self._raise_for_status(response)
        try:
            body = response.json()
        except ValueError as error:
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned an invalid upload response.", 502) from error
        path_value = body[0] if isinstance(body, list) and body else body
        if isinstance(path_value, dict):
            path_value = path_value.get("path") or path_value.get("url")
        if not isinstance(path_value, str) or not path_value:
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned no uploaded image path.", 502)
        return path_value

    def _file_url(self, api_prefix: str, path: str) -> str:
        if path.startswith(("https://", "http://")):
            target = urljoin(f"{self.base_url}/", path)
            parsed = urlparse(target)
            if parsed.scheme == "https" and parsed.hostname == urlparse(self.base_url).hostname:
                return target
            raise AIProviderError("provider_invalid_response", "The Space returned an untrusted upload URL.", 502)
        if path.startswith("file="):
            file_route = path
        else:
            file_route = f"file={quote(path, safe='/')}"
        return f"{self.base_url}{api_prefix}/{file_route}" if api_prefix else f"{self.base_url}/{file_route}"

    def _wait_for_result(
        self,
        api_prefix: str,
        session_hash: str,
        event_id: str,
        started_at: float,
        timeout_seconds: int = INFERENCE_TIMEOUT_SECONDS,
    ):
        path = f"{api_prefix}/queue/data" if api_prefix else "/queue/data"
        url = f"{self.base_url}{path}"
        try:
            response = self.session.get(
                url,
                headers={**self.headers, "Accept": "text/event-stream"},
                params={"session_hash": session_hash},
                stream=True,
                timeout=(CONNECT_TIMEOUT_SECONDS, timeout_seconds),
            )
        except requests.Timeout as error:
            raise AIProviderError("provider_timeout", "Image refinement exceeded the Hugging Face Space time limit.", 504) from error
        except requests.RequestException as error:
            raise AIProviderError("provider_unavailable", "The Hugging Face Space queue is temporarily unavailable.", 503) from error

        with response:
            self._raise_for_status(response)
            event_name = ""
            for raw_line in self._queue_lines(response):
                if time.monotonic() - started_at > timeout_seconds:
                    raise AIProviderError("provider_timeout", "Image refinement exceeded the Hugging Face Space time limit.", 504)
                if not raw_line:
                    continue
                line = raw_line.decode("utf-8", errors="replace") if isinstance(raw_line, bytes) else raw_line
                if line.startswith("event:"):
                    event_name = line.partition(":")[2].strip().lower()
                    continue
                if not line.startswith("data:"):
                    continue
                data_text = line.partition(":")[2].strip()
                if not data_text or data_text == "[DONE]":
                    continue
                try:
                    message = json.loads(data_text)
                except ValueError:
                    if event_name == "error":
                        raise AIProviderError("provider_failed", "The Hugging Face Space failed while refining the image.", 502)
                    continue

                if isinstance(message, dict):
                    received_event_id = message.get("event_id")
                    if received_event_id and received_event_id != event_id:
                        continue
                    message_type = message.get("msg") or message.get("type")
                    if message_type in {"queue_full", "rate_limit", "quota_exceeded"}:
                        raise AIProviderError("provider_rate_limited", "The Hugging Face Space has reached its free usage limit. Try again later.", 429)
                    if message_type in {"error", "process_failed"} or event_name == "error":
                        raise AIProviderError("provider_failed", "The Hugging Face Space failed while refining the image.", 502)
                    if message_type == "process_completed":
                        if not message.get("success", False):
                            raise AIProviderError("provider_failed", "The Hugging Face Space failed while refining the image.", 502)
                        output = (message.get("output") or {}).get("data")
                        if isinstance(output, list) and output:
                            return output[0]
                        raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned no refined image.", 502)
                    if event_name == "complete":
                        output = message.get("data", message)
                        if isinstance(output, list) and output:
                            return output[0]
                        if isinstance(output, dict) and output.get("data"):
                            return output["data"][0]
                elif event_name == "complete" and isinstance(message, list) and message:
                    return message[0]
                elif event_name == "error":
                    raise AIProviderError("provider_failed", "The Hugging Face Space failed while refining the image.", 502)

        raise AIProviderError("provider_failed", "The Hugging Face Space closed its queue before returning an image.", 502)

    @staticmethod
    def _queue_lines(response):
        try:
            yield from response.iter_lines(decode_unicode=True)
        except requests.Timeout as error:
            raise AIProviderError("provider_timeout", "Image refinement exceeded the Hugging Face Space time limit.", 504) from error
        except requests.RequestException as error:
            raise AIProviderError("provider_unavailable", "The Hugging Face Space queue disconnected before returning an image.", 503) from error

    def _download_result(self, api_prefix: str, output) -> tuple[bytes, str]:
        output_url = None
        output_path = None
        if isinstance(output, dict):
            output_url = output.get("url")
            output_path = output.get("path")
        elif isinstance(output, str):
            if output.startswith(("https://", "http://")):
                output_url = output
            else:
                output_path = output
        if output_url:
            target = urljoin(f"{self.base_url}/", str(output_url))
        elif output_path:
            if str(output_path).startswith("file="):
                file_route = str(output_path)
            else:
                file_route = f"file={quote(str(output_path), safe='/')}"
            target = f"{self.base_url}{api_prefix}/{file_route}" if api_prefix else f"{self.base_url}/{file_route}"
        else:
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned no downloadable image.", 502)

        parsed = urlparse(target)
        expected = urlparse(self.base_url)
        if parsed.scheme != "https" or parsed.hostname != expected.hostname:
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned an untrusted image URL.", 502)
        try:
            response = self.session.get(
                target,
                headers=self.headers,
                stream=True,
                timeout=(CONNECT_TIMEOUT_SECONDS, CONNECT_TIMEOUT_SECONDS),
            )
        except requests.Timeout as error:
            raise AIProviderError("provider_timeout", "The refined image could not be downloaded in time.", 504) from error
        except requests.RequestException as error:
            raise AIProviderError("provider_unavailable", "The refined image could not be downloaded from the Space.", 503) from error

        with response:
            self._raise_for_status(response)
            content_length = response.headers.get("Content-Length", "")
            if content_length.isdecimal() and int(content_length) > MAX_ENHANCED_IMAGE_BYTES:
                raise AIProviderError("provider_output_too_large", "The refined image exceeds the supported output size.", 502)
            chunks = []
            total = 0
            try:
                for chunk in response.iter_content(chunk_size=64 * 1024):
                    if not chunk:
                        continue
                    total += len(chunk)
                    if total > MAX_ENHANCED_IMAGE_BYTES:
                        raise AIProviderError("provider_output_too_large", "The refined image exceeds the supported output size.", 502)
                    chunks.append(chunk)
            except requests.Timeout as error:
                raise AIProviderError("provider_timeout", "The refined image could not be downloaded in time.", 504) from error
            except requests.RequestException as error:
                raise AIProviderError("provider_unavailable", "The refined image could not be downloaded from the Space.", 503) from error
            content_type = response.headers.get("Content-Type", "image/png").split(";", 1)[0].strip().lower()
        content = b"".join(chunks)
        if not content or not content_type.startswith("image/"):
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space did not return a valid image file.", 502)
        return content, content_type

    @staticmethod
    def _raise_for_status(response: requests.Response) -> None:
        code = response.status_code
        if 200 <= code < 300:
            return
        if code == 429:
            raise AIProviderError("provider_rate_limited", "The Hugging Face Space has reached its free usage limit. Try again later.", 429)
        if code in {401, 403}:
            raise AIProviderError("provider_authentication_failed", "Hugging Face denied access to the configured Space.", 503)
        if code in {404, 502, 503, 504} or code >= 500:
            raise AIProviderError("provider_unavailable", "The Hugging Face Space is starting or temporarily unavailable.", 503)
        raise AIProviderError("provider_failed", "The Hugging Face Space rejected the image request.", 502)
