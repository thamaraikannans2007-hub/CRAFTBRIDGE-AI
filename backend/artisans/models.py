from django.conf import settings
from django.contrib.postgres.indexes import GinIndex, OpClass
from django.db import models
from django.db.models import F


class ArtisanProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="artisan_profile")
    display_name = models.CharField(max_length=120)
    craft = models.CharField(max_length=120)
    biography = models.TextField(blank=True)
    location = models.CharField(max_length=255)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    years_of_experience = models.PositiveSmallIntegerField(default=0)
    profile_image_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_name", "id"]
        indexes = [
            GinIndex(OpClass(F("display_name"), name="gin_trgm_ops"), name="artisan_name_trgm_idx"),
            GinIndex(OpClass(F("craft"), name="gin_trgm_ops"), name="artisan_craft_trgm_idx"),
        ]

    def __str__(self) -> str:
        return f"{self.display_name} — {self.craft}"
