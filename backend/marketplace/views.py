from django.db.models import Q
from rest_framework import generics, permissions

from products.models import Category, Product
from products.serializers import CategorySerializer
from .serializers import MarketplaceProductSerializer


class MarketplaceProductListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = MarketplaceProductSerializer

    def get_queryset(self):
        products = Product.objects.filter(is_published=True).select_related(
            "owner", "owner__artisan_profile", "category", "auction", "booking_offer"
        ).prefetch_related("images")
        search = self.request.query_params.get("search", "").strip()
        category = self.request.query_params.get("category", "").strip()
        if search:
            products = products.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(owner__artisan_profile__display_name__icontains=search)
                | Q(owner__artisan_profile__craft__icontains=search)
            )
        if category:
            if category.isdecimal():
                products = products.filter(category_id=int(category))
            else:
                products = products.filter(category__slug=category)
        return products


class MarketplaceProductDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = MarketplaceProductSerializer
    queryset = Product.objects.filter(is_published=True).select_related(
        "owner", "owner__artisan_profile", "category", "auction", "booking_offer"
    ).prefetch_related("images")


class MarketplaceCategoryListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = CategorySerializer
    queryset = Category.objects.filter(is_active=True)
