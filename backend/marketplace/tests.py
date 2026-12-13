from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from artisans.models import ArtisanProfile
from products.models import Category, Product


class MarketplaceAPITests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user("maker@example.com", "StrongPassphrase!274", role="artisan")
        self.profile = ArtisanProfile.objects.create(
            user=self.artisan, display_name="Anaya Pottery", craft="Terracotta", location="Kumbharwada",
        )
        self.category = Category.objects.create(name="Pottery", slug="pottery")
        self.published = Product.objects.create(
            owner=self.artisan, category=self.category, title="Red clay lamp",
            description="A handmade terracotta lamp.", price="1250.00", is_published=True,
        )
        Product.objects.create(owner=self.artisan, title="Draft lamp", description="Not for sale", price="800")

    def test_public_product_search_and_category_filter_hide_drafts(self):
        response = self.client.get("/api/marketplace/products/?search=clay&category=pottery")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["id"] for item in response.data["results"]], [self.published.id])

    def test_public_detail_contains_artisan_information(self):
        response = self.client.get(f"/api/marketplace/products/{self.published.id}/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["artisan"]["name"], "Anaya Pottery")
        self.assertEqual(response.data["artisan"]["craft"], "Terracotta")

    def test_inactive_categories_are_not_public(self):
        self.category.is_active = False
        self.category.save(update_fields=["is_active"])
        response = self.client.get("/api/marketplace/categories/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        category_ids = [item["id"] for item in response.data["results"]]
        self.assertNotIn(self.category.id, category_ids)
