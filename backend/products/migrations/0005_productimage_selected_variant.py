from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("products", "0004_product_keywords_product_tags"),
    ]

    operations = [
        migrations.AddField(
            model_name="productimage",
            name="selected_variant",
            field=models.CharField(
                choices=[("original", "Original"), ("enhanced", "Enhanced")],
                default="original",
                max_length=12,
            ),
        ),
    ]
