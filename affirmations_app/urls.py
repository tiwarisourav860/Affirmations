from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AffirmationViewSet, PreloadedQuoteViewSet, signup, user_login, user_logout, get_user_status, add_quote_to_user_list, get_random_quote, get_all_languages

router = DefaultRouter()
router.register(r'affirmations', AffirmationViewSet, basename='affirmation')
router.register(r'preloaded-quotes', PreloadedQuoteViewSet, basename='preloaded-quote')

urlpatterns = [
    path('', include(router.urls)),
    path('signup/', signup, name='signup'),
    path('login/', user_login, name='login'),
    path('logout/', user_logout, name='logout'),
    path('status/', get_user_status, name='status'),
    path('add-quote/', add_quote_to_user_list, name='add_quote_to_user_list'),
    path('random-quote/', get_random_quote, name='get_random_quote'),
    path('languages/', get_all_languages, name='get_all_languages'),
]