from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("products", "0005_productimage_selected_variant"),
    ]

    operations = [
        migrations.AddField(
            model_name="product",
            name="source_transcription",
            field=models.TextField(blank=True, default=""),
        ),
    ]
