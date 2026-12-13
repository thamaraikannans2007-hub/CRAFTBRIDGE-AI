"""Configuration for the CraftBridge AI API.

PostgreSQL is selected by DATABASE_URL. SQLite is a development/test fallback
so contributors can run migrations without provisioning a database server.
"""
from pathlib import Path
from urllib.parse import unquote, urlparse
import os
from decimal import Decimal, InvalidOperation
import secrets
from datetime import timedelta
from datetime import datetime as DateTime

from corsheaders.defaults import default_headers
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent

# Read a developer-created .env without overriding variables provided by the
# process manager, CI, or hosting platform.
ENV_FILE = BASE_DIR / ".env"
if ENV_FILE.is_file():
    for line in ENV_FILE.read_text(encoding="utf-8-sig").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        key, _, value = stripped.partition("=")
        key = key.strip()
        value = value.strip().strip("\"'")
        if not key or ("<" in value and ">" in value):
            continue
        os.environ.setdefault(key, value)


def env_bool(name: str, default: bool = False) -> bool:
    return os.getenv(name, str(default)).strip().lower() in {"1", "true", "yes", "on"}


DEBUG = env_bool("DJANGO_DEBUG", True)
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "")
if not SECRET_KEY:
    if not DEBUG:
        raise ImproperlyConfigured("Set DJANGO_SECRET_KEY to a private value when DEBUG is disabled.")
    SECRET_KEY = secrets.token_urlsafe(50)
if not DEBUG and (len(SECRET_KEY) < 50 or SECRET_KEY == "replace-with-a-random-secret"):
    raise ImproperlyConfigured("Set DJANGO_SECRET_KEY to a long, private value when DEBUG is disabled.")

ALLOWED_HOSTS = [host.strip() for host in os.getenv("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1,testserver").split(",") if host.strip()]
try:
    RATE_LIMIT_TRUSTED_PROXY_COUNT = int(os.getenv("RATE_LIMIT_TRUSTED_PROXY_COUNT", "0"))
except ValueError:
    raise ImproperlyConfigured("RATE_LIMIT_TRUSTED_PROXY_COUNT must be a non-negative integer.") from None
if RATE_LIMIT_TRUSTED_PROXY_COUNT < 0:
    raise ImproperlyConfigured("RATE_LIMIT_TRUSTED_PROXY_COUNT must be a non-negative integer.")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.postgres",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
    "rest_framework_simplejwt.token_blacklist",
    "drf_spectacular",
    "accounts",
    "artisans",
    "products",
    "commerce",
    "marketplace",
    "integrations",
    "opportunities",
    "enquiries",
    "ai_services",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [],
    "APP_DIRS": True,
    "OPTIONS": {"context_processors": [
        "django.template.context_processors.request",
        "django.contrib.auth.context_processors.auth",
        "django.contrib.messages.context_processors.messages",
    ]},
}]
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"


def database_config() -> dict:
    # Supabase's dashboard connection URI is the preferred setting. DATABASE_URL
    # remains supported for local PostgreSQL and deployment-platform conventions.
    database_url = os.getenv("SUPABASE_DB_URL", "").strip() or os.getenv("DATABASE_URL", "").strip()
    if not database_url:
        if not DEBUG:
            raise ImproperlyConfigured("Set SUPABASE_DB_URL (or DATABASE_URL) when DEBUG is disabled.")
        return {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3"}}
    try:
        parsed = urlparse(database_url)
        database_host = parsed.hostname or "localhost"
        database_port = parsed.port
    except ValueError:
        raise ImproperlyConfigured(
            "The database URL is malformed. Check its host syntax and URL-encode reserved characters in credentials."
        ) from None
    if parsed.scheme not in {"postgres", "postgresql", "postgresql+psycopg"}:
        raise ImproperlyConfigured("DATABASE_URL must use the postgresql scheme.")
    supabase_host = database_host.endswith((".supabase.co", ".pooler.supabase.com"))
    pool_mode = os.getenv("SUPABASE_DB_POOL_MODE", "session").strip().lower()
    if pool_mode not in {"direct", "session", "transaction"}:
        raise ImproperlyConfigured("SUPABASE_DB_POOL_MODE must be direct, session, or transaction.")

    # Supabase's session pooler has a finite client-slot limit shared by every
    # app process. Avoid reserving a slot for each idle Django worker/thread by
    # default; deployments may opt into persistent connections explicitly.
    session_pooler = supabase_host and pool_mode == "session"
    default_connection_age = "0" if DEBUG or session_pooler else "60"
    connection_age = 0 if pool_mode == "transaction" else int(
        os.getenv("DB_CONN_MAX_AGE", default_connection_age)
    )
    config = {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": unquote(parsed.path.lstrip("/")),
        "USER": unquote(parsed.username or ""),
        "PASSWORD": unquote(parsed.password or ""),
        "HOST": database_host,
        "PORT": database_port or 5432,
        "CONN_MAX_AGE": connection_age,
        "CONN_HEALTH_CHECKS": connection_age > 0,
    }
    from urllib.parse import parse_qs
    query_options = parse_qs(parsed.query)
    sslmode = query_options.get("sslmode", [os.getenv("DB_SSLMODE", "require" if supabase_host else "prefer")])[0]
    if supabase_host and sslmode not in {"require", "verify-ca", "verify-full"}:
        raise ImproperlyConfigured("Supabase PostgreSQL connections must use SSL.")
    config["OPTIONS"] = {"sslmode": sslmode}
    if pool_mode == "transaction":
        # Supavisor transaction mode does not retain server-side prepared
        # statements between transactions. This is Psycopg 3's supported flag.
        config["OPTIONS"]["prepare_threshold"] = None
    return {"default": config}


DATABASES = database_config()
AUTH_USER_MODEL = "accounts.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 10}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-in"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"
PUBLIC_API_BASE_URL = os.getenv("PUBLIC_API_BASE_URL", "http://localhost:8000" if DEBUG else "").rstrip("/")
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

def configured_origins(name: str, default: str = "") -> list[str]:
    origins = [value.strip().rstrip("/") for value in os.getenv(name, default).split(",") if value.strip()]
    for origin in origins:
        parsed_origin = urlparse(origin)
        if (
            parsed_origin.scheme not in {"http", "https"}
            or not parsed_origin.netloc
            or parsed_origin.username
            or parsed_origin.password
            or parsed_origin.path
            or parsed_origin.params
            or parsed_origin.query
            or parsed_origin.fragment
        ):
            raise ImproperlyConfigured(f"{name} entries must be origins without a path, query, or credentials.")
    return origins


CORS_ALLOWED_ORIGINS = configured_origins(
    "CORS_ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
)
CORS_ALLOW_HEADERS = (*default_headers, "idempotency-key")
PUBLIC_WEB_URL = os.getenv("PUBLIC_WEB_URL", "").rstrip("/")
if not PUBLIC_WEB_URL:
    PUBLIC_WEB_URL = CORS_ALLOWED_ORIGINS[0] if CORS_ALLOWED_ORIGINS else ("http://localhost:5173" if DEBUG else "")
if PUBLIC_WEB_URL:
    _public_web_origin = urlparse(PUBLIC_WEB_URL)
    if (
        _public_web_origin.scheme not in {"http", "https"}
        or not _public_web_origin.netloc
        or _public_web_origin.username
        or _public_web_origin.password
        or _public_web_origin.path
        or _public_web_origin.query
        or _public_web_origin.fragment
    ):
        raise ImproperlyConfigured("PUBLIC_WEB_URL must be a frontend origin without a path or credentials.")
CORS_ALLOW_CREDENTIALS = False

REDIS_URL = os.getenv("REDIS_URL", "").strip()
if REDIS_URL:
    if urlparse(REDIS_URL).scheme not in {"redis", "rediss"}:
        raise ImproperlyConfigured("REDIS_URL must use redis:// or rediss://.")
    CACHES = {
        "default": {
            "BACKEND": "django_redis.cache.RedisCache",
            "LOCATION": REDIS_URL,
            "OPTIONS": {"CLIENT_CLASS": "django_redis.client.DefaultClient"},
            "KEY_PREFIX": "craftbridge",
        }
    }
else:
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "craftbridge-development-cache",
        }
    }

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["accounts.authentication.ReviewerAwareJWTAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 24,
    "DEFAULT_THROTTLE_CLASSES": ["rest_framework.throttling.AnonRateThrottle", "rest_framework.throttling.UserRateThrottle"],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "120/hour",
        "user": "1200/hour",
        "image_enhancement": "10/hour",
        "speech_transcription": "10/hour",
        "description_generation": "10/hour",
        "price_estimation": "30/hour",
        "translation": "10/hour",
        "listing_generation": "10/hour",
        "login": "10/hour",
        "reviewer_demo_login": "10/hour",
        "reviewer_demo_status": "60/hour",
        "registration": "5/hour",
        "token_refresh": "30/hour",
        "product_upload": "20/hour",
          "marketplace_export": "30/hour",
    },
    # Default to REMOTE_ADDR only. Trust forwarded IPs only when the hosting
    # proxy strips client-supplied X-Forwarded-For and this count is verified.
    "NUM_PROXIES": RATE_LIMIT_TRUSTED_PROXY_COUNT,
}

# Transparent cost-based price guidance. Margins are fractions internally
# (0.35 means 35%); the API accepts artisan-entered percentages.
def decimal_setting(name, default):
    try:
        value = Decimal(os.getenv(name, default))
    except (InvalidOperation, TypeError):
        raise ImproperlyConfigured(f"{name} must be a finite decimal number.") from None
    if not value.is_finite():
        raise ImproperlyConfigured(f"{name} must be a finite decimal number.")
    return value


PRICE_ESTIMATE_DEFAULT_PROFIT_MARGIN = decimal_setting("PRICE_ESTIMATE_DEFAULT_PROFIT_MARGIN", "0.35")
PRICE_ESTIMATE_MIN_MARGIN_SPREAD = decimal_setting("PRICE_ESTIMATE_MIN_MARGIN_SPREAD", "0.15")
PRICE_ESTIMATE_MAX_MARGIN_SPREAD = decimal_setting("PRICE_ESTIMATE_MAX_MARGIN_SPREAD", "0.15")
for _name, _value in (
    ("PRICE_ESTIMATE_DEFAULT_PROFIT_MARGIN", PRICE_ESTIMATE_DEFAULT_PROFIT_MARGIN),
    ("PRICE_ESTIMATE_MIN_MARGIN_SPREAD", PRICE_ESTIMATE_MIN_MARGIN_SPREAD),
    ("PRICE_ESTIMATE_MAX_MARGIN_SPREAD", PRICE_ESTIMATE_MAX_MARGIN_SPREAD),
):
    if not Decimal("0") <= _value <= Decimal("3"):
        raise ImproperlyConfigured(f"{_name} must be between 0 and 3 (0% to 300%).")

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=15),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "UPDATE_LAST_LOGIN": True,
}

SPECTACULAR_SETTINGS = {
    "TITLE": "CraftBridge AI API",
    "DESCRIPTION": "Marketplace, artisan profiles, work opportunities and AI service integrations.",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "ENUM_NAME_OVERRIDES": {
        "AIProcessingJobStatusEnum": "ai_services.models.AIProcessingJob.Status",
        "ApplicationStatusEnum": "opportunities.models.Application.Status",
        "ApplicationReviewStatusEnum": ["in_review", "accepted", "rejected"],
        "EnquiryStatusEnum": "enquiries.models.Enquiry.Status",
        "EnquiryUpdateStatusEnum": ["read", "replied", "closed"],
        "HealthStatusEnum": ["ok", "unavailable"],
        "ProductImageProcessingStatusEnum": "products.models.ProductImage.ProcessingStatus",
        "ProductImageVariantEnum": "products.models.ProductImage.ListingVariant",
        "AIOperationResultStatusEnum": ["succeeded"],
    },
}

MAX_UPLOAD_SIZE = int(os.getenv("MAX_UPLOAD_SIZE", str(10 * 1024 * 1024)))
DATA_UPLOAD_MAX_MEMORY_SIZE = MAX_UPLOAD_SIZE + 1024 * 1024
MAX_AUDIO_DURATION_SECONDS = int(os.getenv("MAX_AUDIO_DURATION_SECONDS", "90"))
if not 1 <= MAX_AUDIO_DURATION_SECONDS <= 600:
    raise ImproperlyConfigured("MAX_AUDIO_DURATION_SECONDS must be between 1 and 600.")


def positive_int_setting(name: str, default: str, *, maximum: int = 1_000_000) -> int:
    try:
        value = int(os.getenv(name, default))
    except (TypeError, ValueError):
        raise ImproperlyConfigured(f"{name} must be a positive integer.") from None
    if not 1 <= value <= maximum:
        raise ImproperlyConfigured(f"{name} must be between 1 and {maximum}.")
    return value


DEMO_MODE_ENABLED = env_bool("DEMO_MODE_ENABLED", True)
DEMO_ACCESS_DURATION_DAYS = positive_int_setting("DEMO_ACCESS_DURATION_DAYS", "7", maximum=30)
DEMO_ACCESS_START_AT = os.getenv("DEMO_ACCESS_START_AT", "").strip()
DEMO_ACCESS_EXPIRES_AT = os.getenv("DEMO_ACCESS_EXPIRES_AT", "").strip()
for _demo_timestamp_name, _demo_timestamp_value in (
    ("DEMO_ACCESS_START_AT", DEMO_ACCESS_START_AT),
    ("DEMO_ACCESS_EXPIRES_AT", DEMO_ACCESS_EXPIRES_AT),
):
    if _demo_timestamp_value:
        try:
            _parsed_demo_timestamp = DateTime.fromisoformat(_demo_timestamp_value.replace("Z", "+00:00"))
        except ValueError:
            raise ImproperlyConfigured(f"{_demo_timestamp_name} must be an ISO-8601 timestamp with a timezone.") from None
        if _parsed_demo_timestamp.utcoffset() is None:
            raise ImproperlyConfigured(f"{_demo_timestamp_name} must include a UTC offset or Z suffix.")
if DEMO_ACCESS_START_AT and DEMO_ACCESS_EXPIRES_AT:
    _demo_start = DateTime.fromisoformat(DEMO_ACCESS_START_AT.replace("Z", "+00:00"))
    _demo_expires = DateTime.fromisoformat(DEMO_ACCESS_EXPIRES_AT.replace("Z", "+00:00"))
    if _demo_expires <= _demo_start:
        raise ImproperlyConfigured("DEMO_ACCESS_EXPIRES_AT must be later than DEMO_ACCESS_START_AT.")
DEMO_AI_ENABLED = env_bool("DEMO_AI_ENABLED", True)
DEMO_ADMIN_OVERRIDE = env_bool("DEMO_ADMIN_OVERRIDE", False)
AI_USAGE_GLOBAL_REQUESTS_PER_HOUR = positive_int_setting("AI_USAGE_GLOBAL_REQUESTS_PER_HOUR", "300")
AI_USAGE_GLOBAL_MAX_CONCURRENT = positive_int_setting("AI_USAGE_GLOBAL_MAX_CONCURRENT", "3", maximum=100)
AI_USAGE_DEFAULT_LIMITS = {
    "image_enhancement": (
        positive_int_setting("AI_IMAGE_PER_USER_PER_HOUR", "5"),
        positive_int_setting("AI_IMAGE_PER_IP_PER_HOUR", "12"),
        positive_int_setting("AI_IMAGE_MAX_CONCURRENT", "2", maximum=100),
    ),
    "speech_to_text": (
        positive_int_setting("AI_SPEECH_PER_USER_PER_HOUR", "10"),
        positive_int_setting("AI_SPEECH_PER_IP_PER_HOUR", "20"),
        positive_int_setting("AI_SPEECH_MAX_CONCURRENT", "3", maximum=100),
    ),
    "translation": (
        positive_int_setting("AI_TRANSLATION_PER_USER_PER_HOUR", "10"),
        positive_int_setting("AI_TRANSLATION_PER_IP_PER_HOUR", "20"),
        positive_int_setting("AI_TRANSLATION_MAX_CONCURRENT", "3", maximum=100),
    ),
    "description_generation": (
        positive_int_setting("AI_DESCRIPTION_PER_USER_PER_HOUR", "10"),
        positive_int_setting("AI_DESCRIPTION_PER_IP_PER_HOUR", "20"),
        positive_int_setting("AI_DESCRIPTION_MAX_CONCURRENT", "3", maximum=100),
    ),
    "listing_generation": (
        positive_int_setting("AI_LISTING_PER_USER_PER_HOUR", "10"),
        positive_int_setting("AI_LISTING_PER_IP_PER_HOUR", "20"),
        positive_int_setting("AI_LISTING_MAX_CONCURRENT", "3", maximum=100),
    ),
    "price_estimation": (
        positive_int_setting("AI_PRICE_PER_USER_PER_HOUR", "30"),
        positive_int_setting("AI_PRICE_PER_IP_PER_HOUR", "60"),
        positive_int_setting("AI_PRICE_MAX_CONCURRENT", "10", maximum=100),
    ),
}
SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
if SUPABASE_URL and (urlparse(SUPABASE_URL).scheme != "https" or not urlparse(SUPABASE_URL).netloc):
    raise ImproperlyConfigured("SUPABASE_URL must be a valid HTTPS project URL.")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
SUPABASE_BUCKET = os.getenv("SUPABASE_BUCKET", "").strip()
SUPABASE_BUCKET_PUBLIC = env_bool("SUPABASE_BUCKET_PUBLIC", False)
SUPABASE_SIGNED_URL_TTL = int(os.getenv("SUPABASE_SIGNED_URL_TTL", "3600"))
if not 1 <= SUPABASE_SIGNED_URL_TTL <= 604800:
    raise ImproperlyConfigured("SUPABASE_SIGNED_URL_TTL must be between 1 and 604800 seconds.")
AI_PROVIDER_URL = os.getenv("AI_PROVIDER_URL", "").rstrip("/")
AI_PROVIDER_API_KEY = os.getenv("AI_PROVIDER_API_KEY", "")

# Razorpay is test-only by default. Test and live credentials are kept in
# separate variables so enabling one mode cannot accidentally reuse the other.
RAZORPAY_MODE = os.getenv("RAZORPAY_MODE", "test").strip().lower()
if RAZORPAY_MODE not in {"test", "live"}:
    raise ImproperlyConfigured("RAZORPAY_MODE must be either 'test' or 'live'.")
RAZORPAY_LIVE_ENABLED = env_bool("RAZORPAY_LIVE_ENABLED", False)
_razorpay_test_key_id = os.getenv("RAZORPAY_TEST_KEY_ID", os.getenv("RAZORPAY_KEY_ID", "")).strip()
_razorpay_test_key_secret = os.getenv("RAZORPAY_TEST_KEY_SECRET", os.getenv("RAZORPAY_KEY_SECRET", "")).strip()
_razorpay_test_webhook_secret = os.getenv("RAZORPAY_TEST_WEBHOOK_SECRET", os.getenv("RAZORPAY_WEBHOOK_SECRET", "")).strip()
_razorpay_live_key_id = os.getenv("RAZORPAY_LIVE_KEY_ID", "").strip()
_razorpay_live_key_secret = os.getenv("RAZORPAY_LIVE_KEY_SECRET", "").strip()
_razorpay_live_webhook_secret = os.getenv("RAZORPAY_LIVE_WEBHOOK_SECRET", "").strip()
if RAZORPAY_MODE == "live":
    RAZORPAY_KEY_ID = _razorpay_live_key_id if RAZORPAY_LIVE_ENABLED else ""
    RAZORPAY_KEY_SECRET = _razorpay_live_key_secret if RAZORPAY_LIVE_ENABLED else ""
    RAZORPAY_WEBHOOK_SECRET = _razorpay_live_webhook_secret if RAZORPAY_LIVE_ENABLED else ""
else:
    RAZORPAY_KEY_ID = _razorpay_test_key_id
    RAZORPAY_KEY_SECRET = _razorpay_test_key_secret
    RAZORPAY_WEBHOOK_SECRET = _razorpay_test_webhook_secret
RAZORPAY_API_BASE_URL = os.getenv("RAZORPAY_API_BASE_URL", "https://api.razorpay.com/v1").rstrip("/")
_razorpay_api_url = urlparse(RAZORPAY_API_BASE_URL)
if _razorpay_api_url.scheme != "https" or not _razorpay_api_url.netloc:
    raise ImproperlyConfigured("RAZORPAY_API_BASE_URL must be a valid HTTPS URL.")


def reviewer_demo_datetime(name: str):
    value = os.getenv(name, "").strip()
    if not value:
        return None
    try:
        parsed = DateTime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        raise ImproperlyConfigured(f"{name} must be a timezone-aware ISO-8601 timestamp.") from None
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise ImproperlyConfigured(f"{name} must include a timezone.")
    return parsed


REVIEWER_DEMO_ENABLED = env_bool("REVIEWER_DEMO_ENABLED", False)
REVIEWER_DEMO_START_AT = reviewer_demo_datetime("REVIEWER_DEMO_START_AT")
REVIEWER_DEMO_EXPIRES_AT = reviewer_demo_datetime("REVIEWER_DEMO_EXPIRES_AT")
if REVIEWER_DEMO_ENABLED:
    if REVIEWER_DEMO_START_AT is None or REVIEWER_DEMO_EXPIRES_AT is None:
        raise ImproperlyConfigured("Configure both reviewer demo timestamps before enabling reviewer login.")
    if REVIEWER_DEMO_EXPIRES_AT <= REVIEWER_DEMO_START_AT:
        raise ImproperlyConfigured("REVIEWER_DEMO_EXPIRES_AT must be later than REVIEWER_DEMO_START_AT.")
    if REVIEWER_DEMO_EXPIRES_AT - REVIEWER_DEMO_START_AT > timedelta(days=7):
        raise ImproperlyConfigured("Reviewer access windows cannot exceed seven days.")

# Groq usage is disabled until an administrator verifies that the account is
# on its no-billing Free tier. This protects against sending audio to a paid
# Developer account accidentally; the API key remains server-side.
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
GROQ_STT_MODEL = os.getenv("GROQ_STT_MODEL", "whisper-large-v3").strip()
GROQ_STT_FREE_TIER_CONFIRMED = env_bool("GROQ_STT_FREE_TIER_CONFIRMED", False)
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b").strip()
GROQ_API_BASE_URL = os.getenv("GROQ_API_BASE_URL", "https://api.groq.com/openai/v1").rstrip("/")
_groq_base_url = urlparse(GROQ_API_BASE_URL)
if _groq_base_url.scheme != "https" or not _groq_base_url.netloc:
    raise ImproperlyConfigured("GROQ_API_BASE_URL must be a valid HTTPS URL.")
GROQ_MAX_TOKENS = int(os.getenv("GROQ_MAX_TOKENS", "1000"))
GROQ_TEMPERATURE = float(os.getenv("GROQ_TEMPERATURE", "0.3"))
GROQ_TIMEOUT = float(os.getenv("GROQ_TIMEOUT", "30"))
if not 1 <= GROQ_MAX_TOKENS <= 4096:
    raise ImproperlyConfigured("GROQ_MAX_TOKENS must be between 1 and 4096.")
if not 0 <= GROQ_TEMPERATURE <= 2:
    raise ImproperlyConfigured("GROQ_TEMPERATURE must be between 0 and 2.")
if not 1 <= GROQ_TIMEOUT <= 120:
    raise ImproperlyConfigured("GROQ_TIMEOUT must be between 1 and 120 seconds.")

# The configured Spaces are public Gradio apps. Keep the token server-side and
# use it only from Django when present; it is never sent to the browser.
HF_TOKEN = os.getenv("HF_TOKEN", "").strip()
HF_REALESRGAN_SPACE = os.getenv("HF_REALESRGAN_SPACE", "Nick088/Real-ESRGAN_Pytorch").strip()
HF_ZERODCE_SPACE = os.getenv("HF_ZERODCE_SPACE", "GreazySpoon/Zero-DCE").strip()

if not DEBUG:
    if not os.getenv("DJANGO_ALLOWED_HOSTS") or not ALLOWED_HOSTS or "*" in ALLOWED_HOSTS:
        raise ImproperlyConfigured("Set DJANGO_ALLOWED_HOSTS to explicit production hostnames; wildcards are not allowed.")
    if not (os.getenv("SUPABASE_DB_URL") or os.getenv("DATABASE_URL")):
        raise ImproperlyConfigured("Configure SUPABASE_DB_URL with your Supabase PostgreSQL connection URI.")
    if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY or not SUPABASE_BUCKET:
        raise ImproperlyConfigured("Configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_BUCKET for production storage.")
    if not REDIS_URL:
        raise ImproperlyConfigured("Set REDIS_URL for a shared production cache and consistent API rate limits.")
    if not os.getenv("CORS_ALLOWED_ORIGINS"):
        raise ImproperlyConfigured("Set CORS_ALLOWED_ORIGINS to the deployed frontend origin(s).")
    if not PUBLIC_WEB_URL or urlparse(PUBLIC_WEB_URL).scheme != "https":
        raise ImproperlyConfigured("Set PUBLIC_WEB_URL to the deployed HTTPS frontend origin.")
    if any(urlparse(origin).scheme != "https" for origin in CORS_ALLOWED_ORIGINS):
        raise ImproperlyConfigured("Production CORS_ALLOWED_ORIGINS entries must use HTTPS.")
    CSRF_TRUSTED_ORIGINS = configured_origins("CSRF_TRUSTED_ORIGINS")
    if any(urlparse(origin).scheme != "https" for origin in CSRF_TRUSTED_ORIGINS):
        raise ImproperlyConfigured("Production CSRF_TRUSTED_ORIGINS entries must use HTTPS.")
    SECURE_CONTENT_TYPE_NOSNIFF = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_SSL_REDIRECT = env_bool("DJANGO_SECURE_SSL_REDIRECT", True)
    SECURE_HSTS_SECONDS = int(os.getenv("DJANGO_SECURE_HSTS_SECONDS", "3600"))
    if SECURE_HSTS_SECONDS < 0:
        raise ImproperlyConfigured("DJANGO_SECURE_HSTS_SECONDS cannot be negative.")
    SECURE_HSTS_INCLUDE_SUBDOMAINS = env_bool("DJANGO_SECURE_HSTS_INCLUDE_SUBDOMAINS", False)
    SECURE_HSTS_PRELOAD = env_bool("DJANGO_SECURE_HSTS_PRELOAD", False)
    SECURE_REFERRER_POLICY = "same-origin"
    SECURE_CROSS_ORIGIN_OPENER_POLICY = "same-origin"
    X_FRAME_OPTIONS = "DENY"
    if env_bool("DJANGO_TRUST_PROXY_SSL_HEADER", False):
        # Enable only when the controlled platform proxy overwrites X-Forwarded-Proto.
        SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
else:
    CSRF_TRUSTED_ORIGINS = configured_origins("CSRF_TRUSTED_ORIGINS")
