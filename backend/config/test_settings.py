"""Safe Django test settings that never connect to Supabase or a production DB."""

from .settings import *  # noqa: F403

INSTALLED_APPS = [*INSTALLED_APPS, "qa_tests"]  # noqa: F405
DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / ".test.sqlite3"}}  # noqa: F405
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]
GROQ_STT_FREE_TIER_CONFIRMED = False
