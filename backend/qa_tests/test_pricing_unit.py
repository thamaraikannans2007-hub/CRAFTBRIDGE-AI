from decimal import Decimal

from django.test import SimpleTestCase, override_settings

from ai_services.price_estimation import estimate_product_price


@override_settings(
    PRICE_ESTIMATE_DEFAULT_PROFIT_MARGIN=Decimal("0.35"),
    PRICE_ESTIMATE_MIN_MARGIN_SPREAD=Decimal("0.15"),
    PRICE_ESTIMATE_MAX_MARGIN_SPREAD=Decimal("0.15"),
)
class PricingCalculationUnitTests(SimpleTestCase):
    def test_costs_and_artisan_margin_produce_transparent_range(self):
        result = estimate_product_price(
            category="Home Decor",
            material="Terracotta",
            material_cost=Decimal("500.00"),
            labour_cost=Decimal("300.00"),
            additional_expenses=Decimal("100.00"),
            production_hours=Decimal("5"),
            complexity="medium",
            profit_margin=Decimal("30"),
        )

        self.assertEqual(result["pricing_method"], "cost_based")
        self.assertEqual(result["minimum_price"], Decimal("1035.00"))
        self.assertEqual(result["recommended_price"], Decimal("1170.00"))
        self.assertEqual(result["maximum_price"], Decimal("1305.00"))
        self.assertIn("No comparable market prices were supplied or assumed.", result["explanation"])
