from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('affirmations_app.urls')),
    path('', TemplateView.as_view(template_name='index.html'), name='home'),
    path('login/', TemplateView.as_view(template_name='login.html'), name='login_page'),
    path('signup/', TemplateView.as_view(template_name='signup.html'), name='signup_page'),
] + static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)