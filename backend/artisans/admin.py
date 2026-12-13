from django.contrib import admin
from .models import ArtisanProfile


@admin.register(ArtisanProfile)
class ArtisanProfileAdmin(admin.ModelAdmin):
    list_display = ("display_name", "craft", "city", "state", "user")
    search_fields = ("display_name", "craft", "city", "state", "user__email")
