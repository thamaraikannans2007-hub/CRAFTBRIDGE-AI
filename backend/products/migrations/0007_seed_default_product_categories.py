from django.db import migrations


DEFAULT_CATEGORIES = (
    ("Art & Collectibles", "art-collectibles", "Handmade art, paintings, and collectible crafts."),
    ("Bags & Accessories", "bags-accessories", "Handcrafted bags and wearable accessories."),
    ("Clothing & Textiles", "clothing-textiles", "Handwoven, stitched, printed, and embroidered textiles."),
    ("Home Decor", "home-decor", "Decorative and functional handmade pieces for the home."),
    ("Jewellery", "jewellery", "Handmade jewellery and adornments."),
    ("Leather Crafts", "leather-crafts", "Handcrafted leather goods and accessories."),
    ("Metal Crafts", "metal-crafts", "Hand-forged, cast, and worked metal products."),
    ("Paper Crafts", "paper-crafts", "Handmade paper goods, prints, and stationery."),
    ("Pottery & Ceramics", "pottery-ceramics", "Handmade pottery, ceramic, and terracotta products."),
    ("Wood Crafts", "wood-crafts", "Carved, turned, and assembled handmade wood products."),
)


def seed_categories(apps, schema_editor):
    Category = apps.get_model("products", "Category")
    database = schema_editor.connection.alias

    for name, slug, description in DEFAULT_CATEGORIES:
        categories = Category.objects.using(database)
        # Respect categories already configured by the application owner and
        # avoid unique name/slug collisions when applying this migration.
        if categories.filter(name=name).exists() or categories.filter(slug=slug).exists():
            continue
        categories.create(name=name, slug=slug, description=description, is_active=True)


class Migration(migrations.Migration):
    dependencies = [
        ("products", "0006_product_source_transcription"),
    ]

    operations = [
        migrations.RunPython(seed_categories, migrations.RunPython.noop),
    ]
