from datetime import timedelta

from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from app.models import VisitorPageView


class Command(BaseCommand):
    help = 'Delete anonymous visitor page-view data older than the retention period.'

    def add_arguments(self, parser):
        parser.add_argument('--days', type=int, default=90)

    def handle(self, *args, **options):
        days = options['days']
        if days < 1:
            raise CommandError('--days must be at least 1.')
        cutoff = timezone.now() - timedelta(days=days)
        deleted, _ = VisitorPageView.objects.filter(created_at__lt=cutoff).delete()
        self.stdout.write(self.style.SUCCESS(f'Deleted {deleted} old visitor analytics records.'))
