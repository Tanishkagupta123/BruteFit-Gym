from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('app', '0006_galleryimage_image_file_alter_galleryimage_image_url'),
    ]

    operations = [
        migrations.AlterField(
            model_name='gymenquiry',
            name='status',
            field=models.CharField(
                choices=[
                    ('PENDING', 'Pending'),
                    ('REENQUIRY', 'Already Registered Member'),
                    ('APPROVED', 'Approved'),
                    ('CONTACTED', 'Contacted'),
                    ('CLOSED', 'Closed'),
                ],
                default='PENDING',
                max_length=12,
            ),
        ),
    ]
