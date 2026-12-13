"""Generate a route inventory from Django's registered URL configuration."""

from __future__ import annotations

import argparse
import os
import re
import sys
from pathlib import Path
from typing import Any

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.test_settings")
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import django  # noqa: E402

django.setup()

from django.conf import settings  # noqa: E402
from django.urls import URLPattern, URLResolver, get_resolver  # noqa: E402


def _view_for_method(callback: Any, method: str) -> Any | None:
    view_class = getattr(callback, "cls", None) or getattr(callback, "view_class", None)
    if view_class is None:
        return None
    initkwargs = getattr(callback, "initkwargs", {})
    try:
        view = view_class(**initkwargs)
        action = getattr(callback, "actions", {}).get(method.lower())
        if action:
            view.action = action
        return view
    except Exception:
        return None


def _permission_names(callback: Any, method: str) -> list[str]:
    view = _view_for_method(callback, method)
    if view is not None:
        try:
            return [permission.__class__.__name__ for permission in view.get_permissions()]
        except Exception:
            pass
    view_class = getattr(callback, "cls", None) or getattr(callback, "view_class", None)
    initkwargs = getattr(callback, "initkwargs", {})
    configured = initkwargs.get("permission_classes")
    if configured is None and view_class is not None:
        configured = getattr(view_class, "permission_classes", None)
    if configured is None:
        configured = settings.REST_FRAMEWORK.get("DEFAULT_PERMISSION_CLASSES", [])
    return [getattr(permission, "__name__", str(permission).rsplit(".", 1)[-1]) for permission in configured]


def _access_label(names: list[str]) -> str:
    if "AllowAny" in names:
        return "Public"
    labels = {
        "IsAuthenticated": "Authenticated",
        "IsArtisan": "Artisan",
        "IsCustomer": "Customer",
        "IsAdminUser": "Staff/admin",
        "IsDemoAdministrator": "Demo administrator",
    }
    return ", ".join(dict.fromkeys(labels.get(name, name) for name in names)) or "Configured permissions"


def _serializer_hint(callback: Any, method: str) -> str:
    view_class = getattr(callback, "cls", None) or getattr(callback, "view_class", None)
    serializer = getattr(callback, "initkwargs", {}).get("serializer_class")
    view = _view_for_method(callback, method)
    if view is not None and hasattr(view, "get_serializer_class"):
        try:
            serializer = view.get_serializer_class()
        except Exception:
            pass
    serializer = serializer or getattr(view_class, "serializer_class", None)
    if serializer is None:
        return "Custom JSON or file response; see view implementation"
    name = f"`{serializer.__module__}.{serializer.__name__}`"
    try:
        fields = serializer().fields
        names = [
            f"{field_name}{' (read-only)' if field.read_only else ''}{' (required)' if field.required else ''}"
            for field_name, field in fields.items()
        ]
        if names:
            return f"JSON via {name}; fields: {', '.join(names)}"
    except Exception:
        pass
    return f"JSON via {name}; see serializer for fields"


def _route_rows(patterns: list[Any], prefix: str = "") -> list[tuple[str, Any]]:
    rows: list[tuple[str, Any]] = []
    for pattern in patterns:
        route = str(pattern.pattern)
        if isinstance(pattern, URLResolver):
            if "^" in route or route.startswith("^"):
                route = _normalize_regex(route)
            rows.extend(_route_rows(pattern.url_patterns, prefix + route))
            continue
        if not isinstance(pattern, URLPattern):
            continue
        callback = pattern.callback
        full_path = prefix + route
        if "format" in full_path:
            continue
        if "^" in full_path or "$" in full_path:
            full_path = _normalize_regex(full_path)
        if not full_path.startswith("api/"):
            continue
        if "admin/" in full_path or full_path.startswith("api/docs") or full_path.startswith("api/schema"):
            continue
        rows.append(("/" + full_path, callback))
    return rows


def _normalize_regex(route: str) -> str:
    route = route.lstrip("^").replace("\\.", ".")
    route = re.sub(r"\(\?P<([^>]+)>[^)]+\)", r"<\1>", route)
    route = re.sub(r"\(\?:\.\<format>\)\?", "", route)
    route = route.replace("$", "").replace("^", "")
    return route


def _methods(callback: Any) -> str:
    actions = getattr(callback, "actions", None)
    if actions:
        methods = {method.upper() for method in actions if method not in {"head", "options"}}
    else:
        view_class = getattr(callback, "cls", None) or getattr(callback, "view_class", None)
        methods = {
            method.upper()
            for method in getattr(view_class, "http_method_names", [])
            if method not in {"head", "options"} and hasattr(view_class, method)
        }
    return ", ".join(sorted(methods)) or "See view"


def _method_set(callback: Any) -> set[str]:
    methods = _methods(callback)
    return set() if methods == "See view" else set(methods.split(", "))


def render_inventory() -> str:
    rows = _route_rows(get_resolver().url_patterns)
    by_path: dict[str, dict[str, Any]] = {}
    for path, callback in rows:
        methods = _method_set(callback)
        current = by_path.setdefault(path, {"callbacks": {}})
        for method in methods:
            current["callbacks"].setdefault(method, callback)
    lines = [
        "# API Endpoint Inventory",
        "",
        "Generated from the registered Django URL resolver; provider credentials and environment values are not read or displayed.",
        "Dynamic path segments are shown in Django converter form. Methods exclude implicit HEAD and OPTIONS handling.",
        "",
        "| Endpoint | Method(s) | Access | Request/response contract |",
        "|---|---|---|---|",
    ]
    for path, values in sorted(by_path.items()):
        callbacks = values["callbacks"]
        methods = ", ".join(sorted(callbacks)) or "See view"
        per_method_access = {
            method: _access_label(_permission_names(callback, method))
            for method, callback in callbacks.items()
        }
        access_values = set(per_method_access.values())
        access = next(iter(access_values)) if len(access_values) == 1 else "; ".join(
            f"{method}: {label}" for method, label in sorted(per_method_access.items())
        )
        contracts = {
            _serializer_hint(callback, method)
            for method, callback in callbacks.items()
        }
        contract = next(iter(contracts)) if len(contracts) == 1 else "; ".join(
            f"{method}: {_serializer_hint(callback, method)}"
            for method, callback in sorted(callbacks.items())
        )
        lines.append(f"| `{path}` | {methods} | {access} | {contract} |")
    lines.extend(["", f"**Unique registered API paths:** {len(by_path)}", ""])
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=Path("../docs/API_ENDPOINT_INVENTORY.md"))
    args = parser.parse_args()
    output = args.output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(render_inventory(), encoding="utf-8")
    print(f"Wrote {output} from {len(_route_rows(get_resolver().url_patterns))} registered API patterns.")


if __name__ == "__main__":
    main()
