import os
from django.core.management.base import BaseCommand
from affirmations_app.models import PreloadedQuote
from my_affirmations_project.data.quotes import quotes_data

class Command(BaseCommand):
    help = 'Loads pre-defined quotes into the database.'

    def handle(self, *args, **options):
        if PreloadedQuote.objects.exists():
            self.stdout.write(self.style.WARNING('Quotes already loaded. Skipping...'))
            return

        for quote_dict in quotes_data:
            quote = PreloadedQuote(
                text=quote_dict['text'],
                language=quote_dict['language']
            )
            quote.save()

        self.stdout.write(self.style.SUCCESS(f'Successfully loaded {len(quotes_data)} quotes.'))