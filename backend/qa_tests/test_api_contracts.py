from django.urls import resolve
from rest_framework.test import APITestCase


class APIContractTests(APITestCase):
    def test_public_marketplace_category_endpoint_is_registered_and_readable(self):
        match = resolve("/api/marketplace/categories/")

        self.assertEqual(match.url_name, "marketplace-categories")
        response = self.client.get("/api/marketplace/categories/")
        self.assertEqual(response.status_code, 200)


    def test_artisan_product_collection_requires_authentication(self):
        response = self.client.get("/api/products/")

        self.assertEqual(response.status_code, 401)


    def test_price_estimation_requires_authentication_without_invoking_ai_provider(self):
        response = self.client.post(
            "/api/ai/estimate-price/",
            {
                "category": "Home Decor",
                "material_cost": 500,
                "labour_cost": 300,
                "additional_expenses": 100,
                "production_hours": 5,
                "complexity": "medium",
                "profit_margin": 30,
            },
            format="json",
        )

        self.assertEqual(response.status_code, 401)


    def test_login_preflight_accepts_post_without_authentication(self):
        response = self.client.options("/api/accounts/login/")

        self.assertIn(response.status_code, {200, 204})
        self.assertIn("POST", response.headers.get("Allow", ""))
