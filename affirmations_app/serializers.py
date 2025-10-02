from rest_framework import serializers
from .models import Affirmation, PreloadedQuote
from django.contrib.auth.models import User

class AffirmationSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    class Meta:
        model = Affirmation
        fields = ['id', 'text', 'user']

class PreloadedQuoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = PreloadedQuote
        fields = ['id', 'text', 'language']