from rest_framework import status
from rest_framework.test import APITestCase
from accounts.models import User
from .models import ArtisanProfile


class ArtisanProfileAPITests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user("maker@example.com", "StrongPassphrase!274", role="artisan")
        self.customer = User.objects.create_user("buyer@example.com", "StrongPassphrase!274", role="customer")
        self.payload = {
            "display_name": "Anaya Pottery", "craft": "Terracotta pottery",
            "biography": "Handmade pieces from my family workshop.", "location": "Kumbharwada",
            "city": "Mumbai", "state": "Maharashtra", "years_of_experience": 12,
            "phone": "+919876543210",
        }

    def test_artisan_can_create_and_update_own_profile(self):
        self.client.force_authenticate(self.artisan)
        created = self.client.post("/api/artisans/profile/", self.payload, format="json")
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ArtisanProfile.objects.get(user=self.artisan).location, "Kumbharwada")
        updated = self.client.patch("/api/artisans/profile/", {"location": "Dharavi"}, format="json")
        self.assertEqual(updated.status_code, status.HTTP_200_OK)
        self.assertEqual(updated.data["location"], "Dharavi")

    def test_customer_cannot_create_artisan_profile(self):
        self.client.force_authenticate(self.customer)
        response = self.client.post("/api/artisans/profile/", self.payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(ArtisanProfile.objects.exists())

    def test_public_artisan_profiles_do_not_expose_phone_number(self):
        profile = ArtisanProfile.objects.create(user=self.artisan, **self.payload)

        response = self.client.get(f"/api/artisans/{profile.pk}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertNotIn("phone", response.data)
        self.assertEqual(response.data["display_name"], "Anaya Pottery")

    def test_artisan_can_read_their_phone_from_private_profile_endpoint(self):
        ArtisanProfile.objects.create(user=self.artisan, **self.payload)
        self.client.force_authenticate(self.artisan)

        response = self.client.get("/api/artisans/profile/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["phone"], "+919876543210")
