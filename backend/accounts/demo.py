from __future__ import annotations

from django.conf import settings
from django.utils import timezone


REVIEWER_DEMO_ACCOUNTS = {
    "buyer": {
        "email": "reviewer.buyer@craftbridge.demo",
        "name": "Buyer demo",
        "description": "Browse products, manage a cart, book offers, and try checkout.",
    },
    "auction_buyer": {
        "email": "reviewer.auction@craftbridge.demo",
        "name": "Auction buyer demo",
        "description": "Explore auctions, place bids, and review winner payment flows.",
    },
}


def reviewer_demo_window_is_open(now=None) -> bool:
    now = now or timezone.now()
    starts_at = settings.REVIEWER_DEMO_START_AT
    expires_at = settings.REVIEWER_DEMO_EXPIRES_AT
    return bool(
        settings.REVIEWER_DEMO_ENABLED
        and starts_at is not None
        and expires_at is not None
        and starts_at <= now < expires_at
    )
