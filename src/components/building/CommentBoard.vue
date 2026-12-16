<script setup>
import { ref, watch } from 'vue'
import { fetchCommentsByBuildingId, createComment } from '../../api/buildingApi'

const props = defineProps({
  buildingId: {
    type: String,
    required: true
  }
})

const comments = ref([])
const author = ref('')
const content = ref('')
const submitting = ref(false)

async function loadComments() {
  comments.value = await fetchCommentsByBuildingId(props.buildingId)
}

async function handleSubmit() {
  if (!content.value.trim()) return
  submitting.value = true
  try {
    const saved = await createComment(props.buildingId, {
      author: author.value,
      content: content.value
    })
    comments.value = [saved, ...comments.value]
    content.value = ''
  } finally {
    submitting.value = false
  }
}

watch(() => props.buildingId, loadComments, { immediate: true })
</script>

<template>
  <div class="comment-board">
    <form class="comment-form" @submit.prevent="handleSubmit">
      <div class="form-row">
        <input
          v-model="author"
          type="text"
          maxlength="20"
          placeholder="你的昵称（选填）"
        />
      </div>
      <textarea
        v-model="content"
        rows="3"
        maxlength="300"
        placeholder="写下你对这座古建筑的观感或学习笔记…"
        required
      ></textarea>
      <div class="form-actions">
        <span class="storage-tip">已对接 Django + MySQL 后端（未启动后端时自动暂存本地）</span>
        <button type="submit" class="submit-btn" :disabled="submitting">
          {{ submitting ? '提交中…' : '发布笔记' }}
        </button>
      </div>
    </form>

    <ul v-if="comments.length" class="comment-list">
      <li v-for="item in comments" :key="item.id" class="comment-item">
        <div class="comment-meta">
          <strong>{{ item.author }}</strong>
          <span>{{ item.createdAt }}</span>
        </div>
        <p class="comment-text">{{ item.content }}</p>
      </li>
    </ul>

    <p v-else class="comment-empty">暂无访客笔记，欢迎留下第一条观感。</p>
  </div>
</template>

<style scoped>
.comment-board {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 24px;
}

.comment-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.comment-form input,
.comment-form textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  background: var(--color-bg);
  color: var(--color-ink);
  font-size: 14px;
  outline: none;
}

.comment-form input:focus,
.comment-form textarea:focus {
  border-color: var(--color-primary);
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.storage-tip {
  font-size: 12px;
  color: var(--color-ink-light);
}

.submit-btn {
  padding: 8px 20px;
  background: var(--color-primary);
  color: var(--color-bg);
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s;
}

.submit-btn:hover {
  background: var(--color-primary-hover);
}

.comment-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment-item {
  padding-top: 14px;
  border-top: 1px dashed var(--color-border);
}

.comment-meta {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 6px;
}

.comment-meta strong {
  color: var(--color-primary);
}

.comment-meta span {
  color: var(--color-ink-light);
}

.comment-text {
  font-size: 14px;
  color: #3e3631;
  white-space: pre-wrap;
}

.comment-empty {
  font-size: 14px;
  color: var(--color-ink-light);
  text-align: center;
  padding: 12px 0;
}
</style>
