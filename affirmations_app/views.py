from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.views.decorators.csrf import csrf_exempt
from .models import Affirmation, PreloadedQuote
from .serializers import AffirmationSerializer, PreloadedQuoteSerializer
import random
from django.shortcuts import get_object_or_404
from django.db.models import Q

class AffirmationViewSet(viewsets.ModelViewSet):
    serializer_class = AffirmationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Affirmation.objects.filter(user=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class PreloadedQuoteViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = PreloadedQuote.objects.all()
    serializer_class = PreloadedQuoteSerializer
    permission_classes = [AllowAny]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        language = self.request.query_params.get('language')
        search_query = self.request.query_params.get('search', '').strip()

        if language:
            queryset = queryset.filter(language=language)
        
        if search_query:
            queryset = queryset.filter(Q(text__icontains=search_query))
            
        return queryset

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_quote_to_user_list(request):
    quote_id = request.data.get('quote_id')
    preloaded_quote = get_object_or_404(PreloadedQuote, id=quote_id)
    
    if Affirmation.objects.filter(user=request.user, text=preloaded_quote.text).exists():
        return Response({'error': 'Affirmation already in your list.'}, status=status.HTTP_400_BAD_REQUEST)
    
    new_affirmation = Affirmation.objects.create(user=request.user, text=preloaded_quote.text)
    serializer = AffirmationSerializer(new_affirmation)
    return Response(serializer.data, status=status.HTTP_201_CREATED)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_random_quote(request):
    language = request.query_params.get('language')
    if language and language != 'All':
        quotes = list(PreloadedQuote.objects.filter(language=language))
    else:
        quotes = list(PreloadedQuote.objects.all())

    if not quotes:
        return Response({'text': 'No quotes found.'}, status=status.HTTP_404_NOT_FOUND)
        
    random_quote = random.choice(quotes)
    return Response({'text': random_quote.text, 'language': random_quote.language})

@api_view(['GET'])
@permission_classes([AllowAny])
def get_all_languages(request):
    languages = PreloadedQuote.objects.values_list('language', flat=True).distinct()
    return Response(list(languages))

@api_view(['POST'])
@permission_classes([AllowAny])
@csrf_exempt
def signup(request):
    username = request.data.get('username')
    password = request.data.get('password')
    if not username or not password:
        return Response({'error': 'Username and password are required'}, status=status.HTTP_400_BAD_REQUEST)
    
    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)
        
    user = User.objects.create_user(username=username, password=password)
    user.save()
    login(request, user)
    return Response({'message': 'Signup successful'}, status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([AllowAny])
@csrf_exempt
def user_login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(request, username=username, password=password)
    if user is not None:
        login(request, user)
        return Response({'message': 'Login successful'})
    else:
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def user_logout(request):
    logout(request)
    return Response({'message': 'Logout successful'})

@api_view(['GET'])
def get_user_status(request):
    if request.user.is_authenticated:
        return Response({'is_authenticated': True, 'username': request.user.username})
    else:
        return Response({'is_authenticated': False})