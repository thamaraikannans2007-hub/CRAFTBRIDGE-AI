from decimal import Decimal

from django.conf import settings
from django.contrib.postgres.indexes import OpClass
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import F, Q
from django.db.models.signals import post_delete
from django.dispatch import receiver

from .storage import ProductImageStorage
from .indexes import PostgreSQLGinIndex


class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=90, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "categories"

    def __str__(self) -> str:
        return self.name


class Product(models.Model):
    class PurchaseMode(models.TextChoices):
        NORMAL = "normal", "Normal product"
        AUCTION = "auction", "Auction"
        BOOKING = "booking", "Booking offer"

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="products")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products", null=True, blank=True)
    title = models.CharField(max_length=160)
    description = models.TextField()
    source_transcription = models.TextField(blank=True, default="")
    tags = models.JSONField(default=list, blank=True)
    keywords = models.JSONField(default=list, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))])
    stock_quantity = models.PositiveIntegerField(default=1)
    purchase_mode = models.CharField(max_length=12, choices=PurchaseMode.choices, default=PurchaseMode.NORMAL)
    is_published = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "id"]
        indexes = [
            models.Index(fields=["is_published", "category", "created_at"], name="product_marketplace_idx"),
            PostgreSQLGinIndex(OpClass(F("title"), name="gin_trgm_ops"), name="product_title_trgm_idx"),
            PostgreSQLGinIndex(OpClass(F("description"), name="gin_trgm_ops"), name="product_description_trgm_idx"),
        ]
        constraints = [models.CheckConstraint(condition=Q(price__gt=0), name="product_price_gt_zero")]

    def __str__(self) -> str:
        return self.title


class ProductImage(models.Model):
    class ListingVariant(models.TextChoices):
        ORIGINAL = "original", "Original"
        ENHANCED = "enhanced", "Enhanced"

    class ProcessingStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        PROCESSING = "processing", "Processing"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    class ImageType(models.TextChoices):
        JPEG = "image/jpeg", "JPEG"
        PNG = "image/png", "PNG"
        WEBP = "image/webp", "WebP"

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images")
    original_image = models.ImageField(upload_to="products/original/", storage=ProductImageStorage())
    enhanced_image = models.ImageField(upload_to="products/enhanced/", storage=ProductImageStorage(), blank=True)
    original_image_url = models.CharField(max_length=2048, blank=True)
    enhanced_image_url = models.CharField(max_length=2048, blank=True)
    image_type = models.CharField(max_length=20, choices=ImageType.choices, blank=True, default="")
    processing_status = models.CharField(max_length=12, choices=ProcessingStatus.choices, default=ProcessingStatus.PENDING)
    selected_variant = models.CharField(max_length=12, choices=ListingVariant.choices, default=ListingVariant.ORIGINAL)
    original_metadata = models.JSONField(default=dict)
    enhanced_metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]
        indexes = [models.Index(fields=["product", "created_at"], name="product_image_created_idx")]
        constraints = [
            models.CheckConstraint(
                condition=Q(processing_status__in=["pending", "processing", "completed", "failed"]),
                name="product_image_valid_processing_status",
            ),
            models.CheckConstraint(
                condition=Q(image_type="") | Q(image_type__in=["image/jpeg", "image/png", "image/webp"]),
                name="product_image_valid_image_type",
            ),
        ]

    def __str__(self) -> str:
        return f"Image for {self.product_id}"


@receiver(post_delete, sender=ProductImage)
def delete_product_image_files(sender, instance: ProductImage, **kwargs):
    for image_field in (instance.original_image, instance.enhanced_image):
        if image_field:
            image_field.delete(save=False)
