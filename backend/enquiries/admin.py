from django.contrib import admin
from .models import Enquiry


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    list_display = ("subject", "customer", "artisan", "product", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("subject", "message", "customer__email", "artisan__email", "product__title")
    readonly_fields = ("created_at", "updated_at", "responded_at")
