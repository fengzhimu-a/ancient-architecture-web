from django.db import models


class Building(models.Model):
    """古建筑核心档案表"""

    id = models.SlugField('唯一标识', max_length=64, primary_key=True)
    name = models.CharField('建筑名称', max_length=100)
    subtitle = models.CharField('副标题', max_length=200, blank=True)
    dynasty = models.CharField('朝代', max_length=80)
    region = models.CharField('所属省市', max_length=40)
    region_code = models.CharField('省级行政区划码', max_length=12, db_index=True)
    location = models.CharField('详细地址', max_length=160)
    lng = models.FloatField('经度')
    lat = models.FloatField('纬度')
    category = models.CharField('建筑类型', max_length=40, db_index=True)
    structure = models.CharField('结构形制', max_length=120, blank=True)
    accent_color = models.CharField('主题配色', max_length=20, default='#8c2d19')
    cover = models.CharField('封面图片路径', max_length=255, blank=True)
    summary = models.TextField('一句话简介')
    description = models.JSONField('建筑概述段落列表', default=list)
    specs = models.JSONField('核心档案参数列表', default=list)
    features = models.JSONField('营造特色列表', default=list)
    timeline = models.JSONField('历史沿革时间轴', default=list)
    sort_order = models.PositiveIntegerField('排序权重', default=0)
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)

    class Meta:
        db_table = 'buildings'
        ordering = ['sort_order', 'id']
        verbose_name = '古建筑档案'
        verbose_name_plural = '古建筑档案'

    def __str__(self):
        return f'{self.name}（{self.region}）'

    def to_dict(self):
        """转为与 Vue 前端完全一致的 JSON 结构"""
        return {
            'id': self.id,
            'name': self.name,
            'subtitle': self.subtitle,
            'dynasty': self.dynasty,
            'region': self.region,
            'regionCode': self.region_code,
            'location': self.location,
            'coordinate': [self.lng, self.lat],
            'category': self.category,
            'structure': self.structure,
            'accentColor': self.accent_color,
            'cover': self.cover,
            'summary': self.summary,
            'description': self.description or [],
            'specs': self.specs or [],
            'features': self.features or [],
            'timeline': self.timeline or [],
        }


class Comment(models.Model):
    """古建筑观感与学习笔记表"""

    building = models.ForeignKey(
        Building,
        on_delete=models.CASCADE,
        related_name='comments',
        verbose_name='关联古建筑',
    )
    author = models.CharField('访客昵称', max_length=40, default='匿名访客')
    content = models.TextField('观感内容')
    created_at = models.DateTimeField('发布时间', auto_now_add=True)

    class Meta:
        db_table = 'comments'
        ordering = ['-created_at', '-id']
        verbose_name = '观感与学习笔记'
        verbose_name_plural = '观感与学习笔记'

    def __str__(self):
        return f'{self.author} @ {self.building.name}'

    def to_dict(self):
        return {
            'id': str(self.id),
            'buildingId': self.building_id,
            'author': self.author,
            'content': self.content,
            'createdAt': self.created_at.strftime('%Y/%m/%d %H:%M:%S'),
        }


class Favorite(models.Model):
    """古建筑收藏记录表"""

    building = models.ForeignKey(
        Building,
        on_delete=models.CASCADE,
        related_name='favorites',
        verbose_name='收藏的古建筑',
    )
    visitor_key = models.CharField('访客标识', max_length=64, db_index=True)
    created_at = models.DateTimeField('收藏时间', auto_now_add=True)

    class Meta:
        db_table = 'favorites'
        unique_together = ('building', 'visitor_key')
        ordering = ['-created_at']
        verbose_name = '收藏记录'
        verbose_name_plural = '收藏记录'

    def __str__(self):
        return f'{self.visitor_key} ★ {self.building.name}'


class StampRecord(models.Model):
    """古建筑通识问答通关朱砂印章打卡表"""

    building = models.ForeignKey(
        Building,
        on_delete=models.CASCADE,
        related_name='stamps',
        verbose_name='打卡古建筑',
    )
    visitor_key = models.CharField('访客标识', max_length=64, db_index=True)
    seal_title = models.CharField('印章铭文', max_length=40, default='寻迹已成')
    score = models.PositiveSmallIntegerField('答对题数', default=2)
    total_questions = models.PositiveSmallIntegerField('总题数', default=2)
    earned_at = models.DateTimeField('盖章时间', auto_now_add=True)

    class Meta:
        db_table = 'stamps'
        unique_together = ('building', 'visitor_key')
        ordering = ['-earned_at']
        verbose_name = '朱砂集章记录'
        verbose_name_plural = '朱砂集章记录'

    def __str__(self):
        return f'{self.visitor_key} · {self.seal_title}（{self.building.name}）'

    def to_dict(self):
        return {
            'id': str(self.id),
            'buildingId': self.building_id,
            'buildingName': self.building.name,
            'sealTitle': self.seal_title,
            'score': self.score,
            'totalQuestions': self.total_questions,
            'earnedAt': self.earned_at.strftime('%Y/%m/%d %H:%M'),
        }
