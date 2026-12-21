import json
from django.db.models import Count
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_http_methods
from .models import Building, Comment, Favorite, StampRecord


@require_GET
def health_check(request):
    """健康检查接口，确认 Django 与数据库连通"""
    return JsonResponse({
        'status': 'ok',
        'buildingCount': Building.objects.count(),
    })


@require_GET
def site_overview(request):
    """GET /api/overview/?visitorKey=xxx —— 首页实时数据库聚合概览（统计、印章热度、最新札记、热门榜）"""
    visitor_key = request.GET.get('visitorKey', '').strip()

    stamp_counts = dict(
        StampRecord.objects.values('building_id')
        .annotate(total=Count('id'))
        .values_list('building_id', 'total')
    )
    favorite_counts = dict(
        Favorite.objects.values('building_id')
        .annotate(total=Count('id'))
        .values_list('building_id', 'total')
    )
    comment_counts = dict(
        Comment.objects.values('building_id')
        .annotate(total=Count('id'))
        .values_list('building_id', 'total')
    )

    recent_comments_qs = Comment.objects.select_related('building').order_by(
        '-created_at', '-id'
    )[:6]
    recent_comments = [
        {
            'id': str(c.id),
            'buildingId': c.building_id,
            'buildingName': c.building.name,
            'buildingRegion': c.building.region,
            'author': c.author,
            'content': c.content,
            'createdAt': c.created_at.strftime('%Y/%m/%d %H:%M'),
        }
        for c in recent_comments_qs
    ]

    buildings_qs = list(Building.objects.all())
    popular_buildings = []
    for item in buildings_qs:
        s_cnt = stamp_counts.get(item.id, 0)
        f_cnt = favorite_counts.get(item.id, 0)
        c_cnt = comment_counts.get(item.id, 0)
        popular_buildings.append(
            {
                'id': item.id,
                'name': item.name,
                'region': item.region,
                'dynasty': item.dynasty,
                'category': item.category,
                'cover': item.cover,
                'stampCount': s_cnt,
                'favoriteCount': f_cnt,
                'commentCount': c_cnt,
                'heatScore': s_cnt * 3 + f_cnt * 2 + c_cnt,
                'sortOrder': item.sort_order,
            }
        )
    popular_buildings.sort(key=lambda x: (-x['heatScore'], x['sortOrder']))

    visitor_stamp_count = (
        StampRecord.objects.filter(visitor_key=visitor_key).count()
        if visitor_key
        else 0
    )
    visitor_favorite_count = (
        Favorite.objects.filter(visitor_key=visitor_key).count()
        if visitor_key
        else 0
    )

    return JsonResponse(
        {
            'source': 'mysql',
            'stats': {
                'buildingCount': len(buildings_qs),
                'commentCount': Comment.objects.count(),
                'favoriteCount': Favorite.objects.count(),
                'totalStampsClaimed': StampRecord.objects.count(),
                'visitorStampCount': visitor_stamp_count,
                'visitorFavoriteCount': visitor_favorite_count,
            },
            'stampCountsByBuilding': stamp_counts,
            'favoriteCountsByBuilding': favorite_counts,
            'commentCountsByBuilding': comment_counts,
            'recentComments': recent_comments,
            'popularBuildings': popular_buildings,
        }
    )


@require_GET
def building_list(request):
    """GET /api/buildings/ —— 支持按 category / region / q 筛选"""
    qs = Building.objects.all()

    category = request.GET.get('category', '').strip()
    if category and category != '全部':
        qs = qs.filter(category=category)

    region_code = request.GET.get('regionCode', '').strip()
    if region_code:
        qs = qs.filter(region_code=region_code)

    keyword = request.GET.get('q', '').strip()
    if keyword:
        qs = qs.filter(name__icontains=keyword) | qs.filter(location__icontains=keyword)

    return JsonResponse([item.to_dict() for item in qs], safe=False)


@require_GET
def building_detail(request, building_id):
    """GET /api/buildings/<id>/ —— 获取单个古建筑完整档案"""
    building = get_object_or_404(Building, pk=building_id)
    return JsonResponse(building.to_dict())


@csrf_exempt
@require_http_methods(['GET', 'POST'])
def building_comments(request, building_id):
    """GET/POST /api/buildings/<id>/comments/ —— 查询或发表观感笔记"""
    building = get_object_or_404(Building, pk=building_id)

    if request.method == 'GET':
        comments = building.comments.all()
        return JsonResponse([c.to_dict() for c in comments], safe=False)

    try:
        payload = json.loads(request.body.decode('utf-8') or '{}')
    except json.JSONDecodeError:
        return JsonResponse({'error': '请求体不是合法 JSON'}, status=400)

    content = str(payload.get('content', '')).strip()
    if not content:
        return JsonResponse({'error': '笔记内容不能为空'}, status=400)

    author = str(payload.get('author', '')).strip()[:40] or '匿名访客'
    comment = Comment.objects.create(
        building=building,
        author=author,
        content=content[:500],
    )
    return JsonResponse(comment.to_dict(), status=201)


@require_GET
def favorite_list(request):
    """GET /api/favorites/?visitorKey=xxx —— 获取当前访客收藏的建筑 id 列表"""
    visitor_key = request.GET.get('visitorKey', '').strip()
    if not visitor_key:
        return JsonResponse([], safe=False)

    ids = list(
        Favorite.objects.filter(visitor_key=visitor_key).values_list(
            'building_id', flat=True
        )
    )
    return JsonResponse(ids, safe=False)


@csrf_exempt
@require_http_methods(['POST'])
def toggle_favorite(request):
    """POST /api/favorites/toggle/ —— 切换收藏状态并返回最新收藏 id 列表"""
    try:
        payload = json.loads(request.body.decode('utf-8') or '{}')
    except json.JSONDecodeError:
        return JsonResponse({'error': '请求体不是合法 JSON'}, status=400)

    visitor_key = str(payload.get('visitorKey', '')).strip()[:64]
    building_id = str(payload.get('buildingId', '')).strip()
    if not visitor_key or not building_id:
        return JsonResponse({'error': '缺少 visitorKey 或 buildingId'}, status=400)

    building = get_object_or_404(Building, pk=building_id)
    existing = Favorite.objects.filter(building=building, visitor_key=visitor_key)
    if existing.exists():
        existing.delete()
    else:
        Favorite.objects.create(building=building, visitor_key=visitor_key)

    ids = list(
        Favorite.objects.filter(visitor_key=visitor_key).values_list(
            'building_id', flat=True
        )
    )
    return JsonResponse({'favoriteIds': ids})


@require_GET
def stamp_list(request):
    """GET /api/stamps/?visitorKey=xxx —— 获取访客已集齐的朱砂印章列表"""
    visitor_key = request.GET.get('visitorKey', '').strip()
    if not visitor_key:
        return JsonResponse([], safe=False)

    records = StampRecord.objects.select_related('building').filter(
        visitor_key=visitor_key
    )
    return JsonResponse([item.to_dict() for item in records], safe=False)


@csrf_exempt
@require_http_methods(['POST'])
def claim_stamp(request):
    """POST /api/stamps/claim/ —— 答题通关后向 MySQL 写入朱砂集章记录"""
    try:
        payload = json.loads(request.body.decode('utf-8') or '{}')
    except json.JSONDecodeError:
        return JsonResponse({'error': '请求体不是合法 JSON'}, status=400)

    visitor_key = str(payload.get('visitorKey', '')).strip()[:64]
    building_id = str(payload.get('buildingId', '')).strip()
    seal_title = str(payload.get('sealTitle', '')).strip()[:40] or '寻迹已成'
    score = int(payload.get('score', 2) or 2)
    total_questions = int(payload.get('totalQuestions', 2) or 2)

    if not visitor_key or not building_id:
        return JsonResponse({'error': '缺少 visitorKey 或 buildingId'}, status=400)

    building = get_object_or_404(Building, pk=building_id)
    record, created = StampRecord.objects.update_or_create(
        building=building,
        visitor_key=visitor_key,
        defaults={
            'seal_title': seal_title,
            'score': score,
            'total_questions': total_questions,
        },
    )

    all_records = StampRecord.objects.select_related('building').filter(
        visitor_key=visitor_key
    )
    return JsonResponse(
        {
            'created': created,
            'stamp': record.to_dict(),
            'stamps': [item.to_dict() for item in all_records],
            'persistedToDb': True,
        },
        status=201 if created else 200,
    )
