<template>
  <div class="page-container about-page">
    <section class="about-card">
      <h1 class="section-title">关于「华夏古建志」</h1>
      <p>
        本站是一个面向通识文化方向的中国古建筑展示网站框架，基于 Vue 3 与 Vue Router 构建，采用“页面（views）+ 功能组件（components）+ 接口层（api）”的分层结构，便于后续不断扩展新功能与接入数据库。
      </p>
    </section>

    <section class="about-card">
      <h2 class="section-title">已搭好的模块框架</h2>
      <ul class="roadmap-list">
        <li><strong>典藏首页</strong>：分类筛选、关键词搜索、建筑收藏、卡片跳转详情。</li>
        <li><strong>建筑详览页</strong>：动态路由参数加载、档案参数卡、营造特色、历史时间轴、观感笔记留言板。</li>
        <li><strong>营造常识页</strong>：古建筑专业名词的通识科普卡片与分类浏览。</li>
      </ul>
    </section>

    <section class="about-card">
      <h2 class="section-title">后续可继续扩展的功能方向</h2>
      <ul class="roadmap-list">
        <li>在 <code>src/components/</code> 中新增：实景图集轮播组件、中国古建分布地图组件、古建知识趣味问答组件。</li>
        <li>在 <code>src/api/buildingApi.js</code> 中对接后端（Node.js / Spring Boot / Flask + MySQL 或 SQLite），将建筑数据、用户收藏与留言持久化到数据库。</li>
        <li>增加“投稿 / 管理员录入”页面，支持在网页端直接新增和编辑古建筑条目。</li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.about-page {
  max-width: 860px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.about-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 28px;
}

.about-card p {
  color: #3e3631;
  font-size: 15px;
}

.roadmap-list {
  padding-left: 20px;
  color: #3e3631;
  font-size: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

code {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  padding: 1px 6px;
  border-radius: var(--radius-sm);
  font-size: 13px;
}
</style>
