from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from .models import Application, Opportunity


class OpportunityAPITests(APITestCase):
    def setUp(self):
        self.customer = User.objects.create_user("customer@example.com", "StrongPassphrase!274", role="customer")
        self.artisan = User.objects.create_user("artisan@example.com", "StrongPassphrase!274", role="artisan")
        self.other_artisan = User.objects.create_user("other@example.com", "StrongPassphrase!274", role="artisan")
        self.payload = {"title": "Handmade ceramic tableware", "description": "Seeking a ceramic artisan for a small set.",
                        "craft": "Pottery", "location": "Chennai", "work_type": "commission", "budget_inr": "12000.00"}

    def test_customer_creates_and_artisan_applies_once(self):
        self.client.force_authenticate(self.customer)
        created = self.client.post("/api/opportunities/", self.payload, format="json")
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        opportunity_id = created.data["id"]

        self.client.force_authenticate(self.artisan)
        application = self.client.post(f"/api/opportunities/{opportunity_id}/apply/", {"message": "I have 10 years of experience."}, format="json")
        self.assertEqual(application.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Application.objects.get().applicant, self.artisan)
        duplicate = self.client.post(f"/api/opportunities/{opportunity_id}/apply/", {}, format="json")
        self.assertEqual(duplicate.status_code, status.HTTP_409_CONFLICT)

    def test_customer_tracks_and_updates_application_status(self):
        opportunity = Opportunity.objects.create(creator=self.customer, title="Weaving order", description="", craft="Weaving")
        application = Application.objects.create(opportunity=opportunity, applicant=self.artisan)
        self.client.force_authenticate(self.customer)
        response = self.client.patch(f"/api/opportunities/applications/{application.id}/", {"status": "in_review"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Application.objects.get(pk=application.pk).status, Application.Status.IN_REVIEW)

    def test_applications_are_scoped_to_the_current_artisan(self):
        opportunity = Opportunity.objects.create(creator=self.customer, title="Weaving order", description="", craft="Weaving")
        Application.objects.create(opportunity=opportunity, applicant=self.artisan)
        self.client.force_authenticate(self.other_artisan)
        response = self.client.get("/api/opportunities/applications/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], [])

    def test_customer_can_close_owned_opportunity(self):
        opportunity = Opportunity.objects.create(creator=self.customer, title="Weaving order", description="", craft="Weaving")
        self.client.force_authenticate(self.customer)
        response = self.client.post(f"/api/opportunities/{opportunity.id}/close/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data["is_open"])
        self.client.force_authenticate(self.artisan)
        application = self.client.post(f"/api/opportunities/{opportunity.id}/apply/", {}, format="json")
        self.assertEqual(application.status_code, status.HTTP_400_BAD_REQUEST)
