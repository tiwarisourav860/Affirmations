from django.db import models
from django.contrib.auth.models import User

class Affirmation(models.Model):
    text = models.TextField()
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.text[:50]

class PreloadedQuote(models.Model):
    text = models.TextField(unique=True)
    language = models.CharField(max_length=50)

    def __str__(self):
        return f"[{self.language}] {self.text[:50]}"