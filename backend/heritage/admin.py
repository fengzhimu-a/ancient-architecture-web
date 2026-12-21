from django.contrib import admin
from .models import Building, Comment, Favorite, StampRecord


@admin.register(Building)
class BuildingAdmin(admin.ModelAdmin):
    list_display = ('name', 'id', 'dynasty', 'region', 'category', 'lng', 'lat', 'sort_order')
    list_filter = ('category', 'region')
    search_fields = ('name', 'dynasty', 'location', 'summary')
    ordering = ('sort_order', 'id')


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ('building', 'author', 'short_content', 'created_at')
    list_filter = ('building', 'created_at')
    search_fields = ('author', 'content', 'building__name')

    @admin.display(description='笔记内容')
    def short_content(self, obj):
        return obj.content[:40] + ('…' if len(obj.content) > 40 else '')


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ('building', 'visitor_key', 'created_at')
    list_filter = ('building',)


@admin.register(StampRecord)
class StampRecordAdmin(admin.ModelAdmin):
    list_display = ('building', 'seal_title', 'visitor_key', 'score', 'total_questions', 'earned_at')
    list_filter = ('building', 'earned_at')
    search_fields = ('visitor_key', 'seal_title', 'building__name')
