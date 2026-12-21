from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health_check, name='api-health'),
    path('overview/', views.site_overview, name='api-site-overview'),
    path('buildings/', views.building_list, name='api-building-list'),
    path('buildings/<slug:building_id>/', views.building_detail, name='api-building-detail'),
    path(
        'buildings/<slug:building_id>/comments/',
        views.building_comments,
        name='api-building-comments',
    ),
    path('favorites/', views.favorite_list, name='api-favorite-list'),
    path('favorites/toggle/', views.toggle_favorite, name='api-favorite-toggle'),
    path('stamps/', views.stamp_list, name='api-stamp-list'),
    path('stamps/claim/', views.claim_stamp, name='api-stamp-claim'),
]
