from decimal import Decimal
from unittest.mock import patch

from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from products.models import Product


def price_request(**overrides):
    payload = {
        "category": "Home Decor",
        "material": "Teak wood",
        "material_cost": "500.00",
        "labour_cost": "300.00",
        "additional_expenses": "100.00",
        "production_hours": "5",
        "complexity": "medium",
        "profit_margin": "30",
    }
    payload.update(overrides)
    return payload


@override_settings(
    PRICE_ESTIMATE_DEFAULT_PROFIT_MARGIN=Decimal("0.35"),
    PRICE_ESTIMATE_MIN_MARGIN_SPREAD=Decimal("0.15"),
    PRICE_ESTIMATE_MAX_MARGIN_SPREAD=Decimal("0.15"),
)
class ProductPriceEstimationAPITests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user("pricing-artisan@example.com", "StrongPassphrase!274", role="artisan")
        self.client.force_authenticate(self.artisan)
        throttle = patch("config.throttles.LoggedScopedRateThrottle.allow_request", return_value=True)
        throttle.start()
        self.addCleanup(throttle.stop)

    def estimate(self, payload=None):
        return self.client.post("/api/ai/estimate-price/", payload or price_request(), format="json")

    def test_returns_cost_based_range_with_user_margin_as_recommendation(self):
        before = Product.objects.count()
        response = self.estimate()

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["currency"], "INR")
        self.assertEqual(response.data["pricing_method"], "cost_based")
        self.assertEqual(response.data["confidence"], "indicative")
        self.assertEqual(response.data["minimum_price"], 1035.0)
        self.assertEqual(response.data["recommended_price"], 1170.0)
        self.assertEqual(response.data["maximum_price"], 1305.0)
        self.assertTrue(any("900.00" in line for line in response.data["explanation"]))
        self.assertEqual(Product.objects.count(), before)

    def test_configurable_default_margin_and_spreads_are_used_when_margin_is_omitted(self):
        with override_settings(
            PRICE_ESTIMATE_DEFAULT_PROFIT_MARGIN=Decimal("0.40"),
            PRICE_ESTIMATE_MIN_MARGIN_SPREAD=Decimal("0.10"),
            PRICE_ESTIMATE_MAX_MARGIN_SPREAD=Decimal("0.20"),
        ):
            response = self.estimate(price_request(profit_margin=None))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["minimum_price"], 1170.0)
        self.assertEqual(response.data["recommended_price"], 1260.0)
        self.assertEqual(response.data["maximum_price"], 1440.0)

    def test_rounds_money_to_two_decimals(self):
        response = self.estimate(price_request(
            material_cost="10.01", labour_cost="2.00", additional_expenses="0", profit_margin="33.33"
        ))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["recommended_price"], 16.01)

    def test_optional_comparable_prices_are_reported_but_not_used_in_calculation(self):
        response = self.estimate(price_request(comparable_market_prices=["700", "1500"]))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["recommended_price"], 1170.0)
        self.assertTrue(any("unverified user inputs" in line for line in response.data["explanation"]))
        self.assertFalse(any("₹700.00" in line for line in response.data["explanation"] if "unverified" not in line))

    def test_no_comparable_prices_are_invented(self):
        response = self.estimate(price_request(comparable_market_prices=None))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(any("No comparable market prices were supplied or assumed." in line for line in response.data["explanation"]))

    def test_category_and_complexity_values_do_not_create_unexplained_price_adjustments(self):
        results = []
        for category, complexity in (("Jewellery", "simple"), ("Furniture", "complex"), ("Clothing", "medium")):
            response = self.estimate(price_request(category=category, complexity=complexity))
            self.assertEqual(response.status_code, status.HTTP_200_OK)
            results.append(response.data["recommended_price"])
        self.assertEqual(results, [1170.0, 1170.0, 1170.0])

    def test_rejects_missing_required_fields(self):
        payload = price_request()
        del payload["material_cost"]
        del payload["category"]
        response = self.estimate(payload)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("material_cost", response.data)
        self.assertIn("category", response.data)

    def test_rejects_negative_cost_time_and_comparison_values(self):
        for field, value in (("material_cost", "-1"), ("labour_cost", "-0.01"),
                             ("additional_expenses", "-5"), ("production_hours", "-1"),
                             ("comparable_market_prices", ["-5"])):
            with self.subTest(field=field):
                response = self.estimate(price_request(**{field: value}))
                self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_unrealistic_costs_hours_and_profit_margin(self):
        for field, value in (("material_cost", "10000000.01"), ("production_hours", "1000.01"),
                             ("profit_margin", "300.01"), ("profit_margin", "NaN")):
            with self.subTest(field=field, value=value):
                response = self.estimate(price_request(**{field: value}))
                self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_combined_cost_above_supported_limit(self):
        response = self.estimate(price_request(material_cost="6000000", labour_cost="5000000"))
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_invalid_complexity_and_too_many_comparisons(self):
        for payload in (price_request(complexity="extreme"),
                        price_request(comparable_market_prices=["100"] * 11),
                        price_request(comparable_market_prices=[])):
            with self.subTest(payload=payload):
                self.assertEqual(self.estimate(payload).status_code, status.HTTP_400_BAD_REQUEST)

    def test_requires_authentication_and_artisan_role(self):
        self.client.force_authenticate(user=None)
        self.assertEqual(self.estimate().status_code, status.HTTP_401_UNAUTHORIZED)

        customer = User.objects.create_user("pricing-customer@example.com", "StrongPassphrase!274", role="customer")
        self.client.force_authenticate(customer)
        self.assertEqual(self.estimate().status_code, status.HTTP_403_FORBIDDEN)
