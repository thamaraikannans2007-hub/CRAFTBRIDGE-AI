from pathlib import Path
import struct

from django.conf import settings
from rest_framework import serializers


SUPPORTED_AUDIO_TYPES = {
    ".aac": {"audio/aac", "audio/aacp", "audio/mp4"},
    ".flac": {"audio/flac", "audio/x-flac"},
    ".m4a": {"audio/mp4", "audio/m4a", "audio/x-m4a"},
    ".mp3": {"audio/mpeg", "audio/mp3", "audio/mpga"},
    ".mp4": {"audio/mp4", "video/mp4"},
    ".mpga": {"audio/mpga", "audio/mpeg"},
    ".mpeg": {"audio/mpeg", "audio/mpga"},
    ".oga": {"audio/ogg", "audio/oga"},
    ".ogg": {"audio/ogg", "application/ogg"},
    ".wav": {"audio/wav", "audio/x-wav", "audio/wave"},
    ".webm": {"audio/webm", "video/webm"},
}


def _has_expected_signature(extension: str, header: bytes) -> bool:
    if extension == ".webm":
        return header.startswith(b"\x1aE\xdf\xa3")
    if extension in {".ogg", ".oga"}:
        return header.startswith(b"OggS")
    if extension == ".wav":
        return len(header) >= 12 and header.startswith(b"RIFF") and header[8:12] == b"WAVE"
    if extension in {".mp4", ".m4a"}:
        return len(header) >= 8 and header[4:8] == b"ftyp"
    if extension == ".flac":
        return header.startswith(b"fLaC")
    if extension in {".mp3", ".mpga", ".mpeg"}:
        return header.startswith(b"ID3") or (len(header) >= 2 and header[0] == 0xFF and header[1] & 0xE0 == 0xE0)
    if extension == ".aac":
        return len(header) >= 2 and header[0] == 0xFF and header[1] & 0xF6 == 0xF0
    return False


def _wav_duration_seconds(file_object, file_size: int) -> float | None:
    """Read WAV chunk headers without loading the audio payload into memory."""
    start = file_object.tell()
    try:
        header = file_object.read(12)
        if len(header) < 12 or header[:4] != b"RIFF" or header[8:12] != b"WAVE":
            return None
        byte_rate = None
        data_size = None
        consumed = 12
        while consumed + 8 <= file_size and consumed < 1024 * 1024:
            chunk = file_object.read(8)
            if len(chunk) < 8:
                break
            chunk_name = chunk[:4]
            chunk_size = struct.unpack("<I", chunk[4:])[0]
            consumed += 8
            if chunk_name == b"fmt " and chunk_size >= 12:
                fmt_header = file_object.read(min(chunk_size, 16))
                if len(fmt_header) >= 12:
                    byte_rate = struct.unpack_from("<I", fmt_header, 8)[0]
                file_object.seek(chunk_size - len(fmt_header), 1)
            elif chunk_name == b"data":
                data_size = chunk_size
                break
            else:
                file_object.seek(chunk_size, 1)
            consumed += chunk_size
            if chunk_size % 2:
                file_object.seek(1, 1)
                consumed += 1
        if byte_rate and data_size is not None:
            return data_size / byte_rate
        return None
    except (OSError, struct.error):
        return None
    finally:
        file_object.seek(start)


def validate_audio_file(audio):
    if not audio or not getattr(audio, "size", 0):
        raise serializers.ValidationError("The audio recording is empty.")

    configured_limit = max(0, int(getattr(settings, "MAX_UPLOAD_SIZE", 10 * 1024 * 1024)))
    free_tier_limit = 25 * 1024 * 1024
    size_limit = min(configured_limit, free_tier_limit)
    if audio.size > size_limit:
        raise serializers.ValidationError(
            f"Audio exceeds the configured {size_limit // (1024 * 1024)} MB upload limit."
        )

    extension = Path(getattr(audio, "name", "")).suffix.lower()
    allowed_types = SUPPORTED_AUDIO_TYPES.get(extension)
    if not allowed_types:
        raise serializers.ValidationError(
            "Upload a supported audio file: WebM, OGG, MP4/M4A, WAV, MP3, AAC, or FLAC."
        )

    content_type = (getattr(audio, "content_type", "") or "").split(";", 1)[0].strip().lower()
    if content_type and content_type not in allowed_types and content_type not in {"application/octet-stream", "binary/octet-stream"}:
        raise serializers.ValidationError("The audio file extension does not match its media type.")

    file_object = getattr(audio, "file", audio)
    try:
        position = file_object.tell()
        header = file_object.read(16)
        file_object.seek(position)
    except (AttributeError, OSError):
        raise serializers.ValidationError("The audio file could not be read.") from None
    if not _has_expected_signature(extension, header):
        raise serializers.ValidationError("The uploaded file does not contain a supported audio format.")
    if extension == ".wav":
        duration = _wav_duration_seconds(file_object, audio.size)
        if duration is not None and duration > 90:
            raise serializers.ValidationError("Audio recordings must be 90 seconds or shorter.")

    return audio
