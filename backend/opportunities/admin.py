from django.contrib import admin
from .models import Application, Opportunity


class ApplicationInline(admin.TabularInline):
    model = Application
    extra = 0
    readonly_fields = ("applicant", "message", "status", "created_at", "updated_at")


@admin.register(Opportunity)
class OpportunityAdmin(admin.ModelAdmin):
    list_display = ("title", "creator", "work_type", "location", "is_open", "created_at")
    list_filter = ("work_type", "is_open")
    search_fields = ("title", "description", "creator__email")
    inlines = (ApplicationInline,)


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ("opportunity", "applicant", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("opportunity__title", "applicant__email")
