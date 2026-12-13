"""OpenAPI metadata for the reviewer-aware JWT authentication class."""

from drf_spectacular.extensions import OpenApiAuthenticationExtension
from drf_spectacular.plumbing import build_bearer_security_scheme_object


class ReviewerAwareJWTAuthenticationScheme(OpenApiAuthenticationExtension):
    target_class = "accounts.authentication.ReviewerAwareJWTAuthentication"
    name = "jwtAuth"

    def get_security_definition(self, auto_schema):
        return build_bearer_security_scheme_object(
            header_name="AUTHORIZATION",
            token_prefix="Bearer",
            bearer_format="JWT",
        )
