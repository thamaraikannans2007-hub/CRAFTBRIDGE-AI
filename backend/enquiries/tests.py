from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from products.models import Product
from .models import Enquiry


class EnquiryAPITests(APITestCase):
    def setUp(self):
        self.customer = User.objects.create_user("customer@example.com", "StrongPassphrase!274", role="customer")
        self.artisan = User.objects.create_user("artisan@example.com", "StrongPassphrase!274", role="artisan")
        self.other_customer = User.objects.create_user("other@example.com", "StrongPassphrase!274", role="customer")
        self.product = Product.objects.create(owner=self.artisan, title="Clay lamp", description="Lamp", price="750", is_published=True)

    def test_customer_creates_enquiry_and_artisan_replies(self):
        self.client.force_authenticate(self.customer)
        created = self.client.post("/api/enquiries/", {
            "artisan": self.artisan.id, "product": self.product.id,
            "subject": "Custom order", "message": "Can this be made in blue?",
        }, format="json")
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        enquiry_id = created.data["id"]
        self.assertTrue(Enquiry.objects.filter(customer=self.customer, artisan=self.artisan).exists())

        self.client.force_authenticate(self.artisan)
        response = self.client.patch(f"/api/enquiries/{enquiry_id}/", {"response": "Yes, a blue glaze is available."}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], Enquiry.Status.REPLIED)

    def test_customers_cannot_read_other_customers_enquiries(self):
        enquiry = Enquiry.objects.create(customer=self.customer, artisan=self.artisan, message="Question")
        self.client.force_authenticate(self.other_customer)
        self.assertEqual(self.client.get(f"/api/enquiries/{enquiry.id}/").status_code, status.HTTP_404_NOT_FOUND)

    def test_artisan_cannot_reply_to_another_artisans_enquiry(self):
        other_artisan = User.objects.create_user("second@example.com", "StrongPassphrase!274", role="artisan")
        enquiry = Enquiry.objects.create(customer=self.customer, artisan=self.artisan, message="Question")
        self.client.force_authenticate(other_artisan)
        self.assertEqual(self.client.patch(f"/api/enquiries/{enquiry.id}/", {"response": "Reply"}, format="json").status_code, status.HTTP_404_NOT_FOUND)
