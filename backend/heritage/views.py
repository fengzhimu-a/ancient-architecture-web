import json
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_http_methods
from .models import Building, Comment, Favorite


@require_GET
def health_check(request):
    """健康检查接口，确认 Django 与数据库连通"""
    return JsonResponse({
        'status': 'ok',
        'buildingCount': Building.objects.count(),
    })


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
