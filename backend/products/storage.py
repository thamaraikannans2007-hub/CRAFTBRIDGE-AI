import mimetypes
from pathlib import PurePosixPath
from uuid import uuid4
from urllib.parse import quote, urlparse

import requests
from django.conf import settings
from django.core.files.storage import FileSystemStorage, Storage
from django.utils.deconstruct import deconstructible


class StorageUploadError(Exception):
    """Raised when the configured remote image store cannot save an object."""


@deconstructible
class ProductImageStorage(Storage):
    """Supabase Storage backend with a filesystem fallback for development/tests."""

    def __init__(self):
        pass

    @property
    def local(self):
        return FileSystemStorage(location=settings.MEDIA_ROOT, base_url=settings.MEDIA_URL)

    @property
    def remote_configured(self) -> bool:
        return bool(settings.SUPABASE_URL and settings.SUPABASE_SERVICE_ROLE_KEY and settings.SUPABASE_BUCKET)

    @property
    def partial_remote_config(self) -> bool:
        has_remote_credentials = bool(settings.SUPABASE_URL or settings.SUPABASE_SERVICE_ROLE_KEY)
        return has_remote_credentials and not self.remote_configured

    def _save(self, name, content):
        if self.partial_remote_config:
            raise StorageUploadError("Supabase storage settings are incomplete.")
        if not self.remote_configured:
            return self.local._save(name, content)
        object_name = quote(name.replace("\\", "/"), safe="/")
        url = f"{settings.SUPABASE_URL}/storage/v1/object/{settings.SUPABASE_BUCKET}/{object_name}"
        key = settings.SUPABASE_SERVICE_ROLE_KEY
        # Opaque Supabase secret keys are API keys, not JWTs; send them only
        # through apikey. Legacy service_role keys are accepted there as well.
        headers = {"apikey": key,
                   "Content-Type": getattr(content, "content_type", None) or mimetypes.guess_type(name)[0] or "application/octet-stream",
                   "x-upsert": "false"}
        try:
            if hasattr(content, "chunks"):
                upload_body = b"".join(content.chunks())
            else:
                if hasattr(content, "seek"):
                    content.seek(0)
                upload_body = content.read() if hasattr(content, "read") else content
            response = requests.post(url, headers=headers, data=upload_body, timeout=30)
            response.raise_for_status()
        except (requests.RequestException, OSError, ValueError) as error:
            raise StorageUploadError("Supabase Storage rejected the image upload.") from error
        return name

    def _open(self, name, mode="rb"):
        if not self.remote_configured:
            return self.local._open(name, mode)
        object_name = quote(name.replace("\\", "/"), safe="/")
        access_type = "public" if settings.SUPABASE_BUCKET_PUBLIC else "authenticated"
        url = f"{settings.SUPABASE_URL}/storage/v1/object/{access_type}/{settings.SUPABASE_BUCKET}/{object_name}"
        headers = {} if settings.SUPABASE_BUCKET_PUBLIC else {"apikey": settings.SUPABASE_SERVICE_ROLE_KEY}
        try:
            response = requests.get(url, headers=headers, timeout=30)
            response.raise_for_status()
        except requests.RequestException as error:
            raise StorageUploadError("Supabase Storage could not read the image.") from error
        from django.core.files.base import ContentFile
        return ContentFile(response.content, name=PurePosixPath(name).name)

    def delete(self, name):
        if not self.remote_configured:
            return self.local.delete(name)
        object_name = quote(name.replace("\\", "/"), safe="/")
        url = f"{settings.SUPABASE_URL}/storage/v1/object/{settings.SUPABASE_BUCKET}"
        key = settings.SUPABASE_SERVICE_ROLE_KEY
        try:
            response = requests.delete(url, headers={"apikey": key},
                                       json={"prefixes": [object_name]}, timeout=30)
            response.raise_for_status()
        except requests.RequestException as error:
            raise StorageUploadError("Supabase Storage could not delete the image.") from error

    def exists(self, name):
        if not self.remote_configured:
            return self.local.exists(name)
        return False

    def url(self, name):
        if not self.remote_configured:
            local_url = self.local.url(name)
            return f"{settings.PUBLIC_API_BASE_URL}{local_url}" if settings.PUBLIC_API_BASE_URL else local_url
        object_name = quote(name.replace("\\", "/"), safe="/")
        if settings.SUPABASE_BUCKET_PUBLIC:
            return f"{settings.SUPABASE_URL}/storage/v1/object/public/{settings.SUPABASE_BUCKET}/{object_name}"
        return self._signed_url(object_name)

    def _signed_url(self, object_name):
        url = f"{settings.SUPABASE_URL}/storage/v1/object/sign/{quote(settings.SUPABASE_BUCKET, safe='')}/{object_name}"
        try:
            response = requests.post(
                url,
                headers={"apikey": settings.SUPABASE_SERVICE_ROLE_KEY},
                json={"expiresIn": settings.SUPABASE_SIGNED_URL_TTL},
                timeout=30,
            )
            response.raise_for_status()
            payload = response.json()
        except (requests.RequestException, ValueError) as error:
            raise StorageUploadError("Supabase Storage could not create an image URL.") from error

        signed_path = payload.get("signedURL") or payload.get("signedUrl") if isinstance(payload, dict) else None
        if not isinstance(signed_path, str) or not signed_path:
            raise StorageUploadError("Supabase Storage returned an invalid signed image URL.")
        if signed_path.startswith(("http://", "https://")):
            signed_host = urlparse(signed_path).hostname
            expected_host = urlparse(settings.SUPABASE_URL).hostname
            if urlparse(signed_path).scheme != "https" or signed_host != expected_host:
                raise StorageUploadError("Supabase Storage returned an untrusted image URL.")
            return signed_path
        if signed_path.startswith("/storage/v1/"):
            return f"{settings.SUPABASE_URL}{signed_path}"
        if signed_path.startswith("/"):
            return f"{settings.SUPABASE_URL}/storage/v1{signed_path}"
        return f"{settings.SUPABASE_URL}/storage/v1/{signed_path}"

    def size(self, name):
        if not self.remote_configured:
            return self.local.size(name)
        return self._open(name).size

    def get_available_name(self, name, max_length=None):
        normalized_name = name.replace("\\", "/")
        suffix = PurePosixPath(normalized_name).suffix.lower()
        parent = PurePosixPath(normalized_name).parent
        unique = f"{uuid4().hex}{suffix}"
        return str(parent / unique) if str(parent) != "." else unique
