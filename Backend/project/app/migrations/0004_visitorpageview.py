import uuid

from django.db import migrations, models
import django.utils.timezone


class Migration(migrations.Migration):

    dependencies = [
        ('app', '0003_platformsettings_saasplan_member_date_of_birth_and_more'),
    ]

    operations = [
        migrations.CreateModel(
            name='VisitorPageView',
            fields=[
                ('id', models.CharField(default=uuid.uuid4, editable=False, max_length=36, primary_key=True, serialize=False)),
                ('visitor_id', models.CharField(db_index=True, max_length=36)),
                ('session_id', models.CharField(db_index=True, max_length=36)),
                ('page_path', models.CharField(max_length=300)),
                ('source', models.CharField(blank=True, max_length=100)),
                ('campaign', models.CharField(blank=True, max_length=100)),
                ('device_type', models.CharField(default='Other', max_length=12)),
                ('device_model', models.CharField(blank=True, max_length=80)),
                ('os_name', models.CharField(blank=True, max_length=40)),
                ('browser_name', models.CharField(blank=True, max_length=40)),
                ('duration_seconds', models.PositiveIntegerField(default=0)),
                ('created_at', models.DateTimeField(auto_now_add=True, db_index=True)),
                ('last_seen_at', models.DateTimeField(db_index=True, default=django.utils.timezone.now)),
            ],
            options={
                'indexes': [
                    models.Index(fields=['created_at', 'page_path'], name='app_visitor_created_3b2d80_idx'),
                    models.Index(fields=['created_at', 'device_type'], name='app_visitor_created_c4e9a4_idx'),
                ],
            },
        ),
    ]
