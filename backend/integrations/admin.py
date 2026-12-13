from django.contrib import admin

from .models import MarketplaceConnection, MarketplaceListing, MarketplaceSyncLog


@admin.register(MarketplaceConnection)
class MarketplaceConnectionAdmin(admin.ModelAdmin):
    list_display = ("artisan", "marketplace", "status", "connected_at", "last_synced_at")
    list_filter = ("marketplace", "status")
    search_fields = ("artisan__email", "account_label")
    readonly_fields = ("created_at", "updated_at")


@admin.register(MarketplaceListing)
class MarketplaceListingAdmin(admin.ModelAdmin):
    list_display = ("product", "marketplace", "status", "external_listing_id", "last_synced_at")
    list_filter = ("marketplace", "status")
    search_fields = ("product__title", "external_listing_id")
    readonly_fields = ("created_at", "updated_at")


@admin.register(MarketplaceSyncLog)
class MarketplaceSyncLogAdmin(admin.ModelAdmin):
    list_display = ("listing", "action", "result", "created_at")
    list_filter = ("action", "result")
    readonly_fields = ("listing", "action", "result", "message", "details", "created_at")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
