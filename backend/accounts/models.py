from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Application user — extends Django's built-in user with email as login."""

    email = models.EmailField(unique=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return self.email
