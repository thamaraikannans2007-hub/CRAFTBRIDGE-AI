from __future__ import annotations

import re

import pytest


def pytest_collection_modifyitems(items) -> None:
    """Apply useful suite markers to the existing app-level Django tests."""
    for item in items:
        node = "/" + item.nodeid.lower().replace("\\", "/").lstrip("/")
        if "/accounts/" in node or "/artisans/" in node or "/products/" in node or "/marketplace/" in node or "/commerce/" in node or "/opportunities/" in node or "/enquiries/" in node or "/integrations/" in node or "/ai_services/" in node or "/qa_tests/" in node:
            item.add_marker(pytest.mark.api)
        if "/ai_services/" in node:
            item.add_marker(pytest.mark.ai)
        if "/qa_tests/" in node and "price_estimation_requires_authentication" in node:
            item.add_marker(pytest.mark.ai)
        if "/commerce/" in node:
            item.add_marker(pytest.mark.payments)
        if any(folder in node for folder in ("/accounts/", "/artisans/", "/products/", "/commerce/", "/opportunities/", "/enquiries/", "/integrations/", "/ai_services/", "/qa_tests/")):
            if re.search(r"auth|permission|owner|scope|cannot|privacy|secret|invalid|rate_limit|role|profile|selection|unauthorized|cross|preflight", node):
                item.add_marker(pytest.mark.security)
        if "/qa_tests/test_pricing_unit.py" in node:
            item.add_marker(pytest.mark.unit)
