from django.contrib import admin
from django.urls import include, path

admin.site.site_header = '华夏古建志 · 数据管理后台'
admin.site.site_title = '华夏古建志后台'
admin.site.index_title = '古建筑档案与互动数据管理'

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('heritage.urls')),
]
