"""Transparent, deterministic cost-based product price guidance."""

from decimal import Decimal, ROUND_HALF_UP

from django.conf import settings


CENT = Decimal("0.01")
MAX_MARGIN = Decimal("3")


def _money(value: Decimal) -> Decimal:
    return value.quantize(CENT, rounding=ROUND_HALF_UP)


def estimate_product_price(*, category, material, material_cost, labour_cost,
                            additional_expenses, production_hours, complexity,
                            profit_margin=None, comparable_market_prices=None):
    """Estimate a price range from supplied costs; no market data is inferred."""
    total_cost = material_cost + labour_cost + additional_expenses

    if profit_margin is None:
        recommended_margin = settings.PRICE_ESTIMATE_DEFAULT_PROFIT_MARGIN
        margin_source = "the configured default profit margin"
    else:
        recommended_margin = profit_margin / Decimal("100")
        margin_source = "your requested profit margin"

    minimum_margin = max(Decimal("0"), recommended_margin - settings.PRICE_ESTIMATE_MIN_MARGIN_SPREAD)
    maximum_margin = min(MAX_MARGIN, recommended_margin + settings.PRICE_ESTIMATE_MAX_MARGIN_SPREAD)
    recommended_margin = min(recommended_margin, MAX_MARGIN)

    minimum_price = _money(total_cost * (Decimal("1") + minimum_margin))
    recommended_price = _money(total_cost * (Decimal("1") + recommended_margin))
    maximum_price = _money(total_cost * (Decimal("1") + maximum_margin))

    explanation = [
        f"Base cost is ₹{_money(total_cost):,.2f}: materials ₹{_money(material_cost):,.2f}, "
        f"labour ₹{_money(labour_cost):,.2f}, and additional expenses ₹{_money(additional_expenses):,.2f}.",
        f"The recommended price applies {recommended_margin * 100:.2f}% profit over those supplied costs; "
        f"the range uses configurable margins around {margin_source}.",
        f"Category: {category}. Material: {material}. Production time: {production_hours.normalize()} hours. "
        f"Complexity: {complexity}.",
        "Production time and complexity are shown as context; labour cost is treated as the total labour amount "
        "you entered, so hours are not multiplied into the cost a second time.",
        "This is indicative cost-based guidance, not a trained model or a guaranteed market price.",
    ]

    comparable_prices = comparable_market_prices or []
    if comparable_prices:
        low = min(comparable_prices)
        high = max(comparable_prices)
        explanation.append(
            f"You supplied comparable prices from ₹{_money(low):,.2f} to ₹{_money(high):,.2f}. "
            "They are unverified user inputs and are displayed for context only; they do not change this estimate."
        )
    else:
        explanation.append("No comparable market prices were supplied or assumed.")

    return {
        "success": True,
        "currency": "INR",
        "minimum_price": minimum_price,
        "maximum_price": maximum_price,
        "recommended_price": recommended_price,
        "pricing_method": "cost_based",
        "confidence": "indicative",
        "explanation": explanation,
    }
