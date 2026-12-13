from django.contrib import admin
from .models import Category, Product, ProductImage


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 0
    readonly_fields = ("original_image_url", "enhanced_image_url", "original_metadata", "enhanced_metadata")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "category", "purchase_mode", "price", "stock_quantity", "is_published")
    list_filter = ("is_published", "purchase_mode", "category")
    search_fields = ("title", "description", "owner__email")
    inlines = (ProductImageInline,)
