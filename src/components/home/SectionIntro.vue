<script setup>
defineProps({
  indexLabel: {
    type: String,
    default: ''
  },
  eyebrow: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    required: true
  },
  quote: {
    type: String,
    default: ''
  },
  quoteAuthor: {
    type: String,
    default: ''
  },
  paragraphs: {
    type: Array,
    required: true
  }
})
</script>

<template>
  <section class="section-intro">
    <div class="intro-inner">
      <div v-if="indexLabel || eyebrow" class="intro-meta">
        <span v-if="indexLabel" class="intro-index">{{ indexLabel }}</span>
        <span v-if="eyebrow" class="intro-eyebrow">{{ eyebrow }}</span>
      </div>

      <h2 class="intro-title">{{ title }}</h2>
      <div class="intro-divider" aria-hidden="true">
        <span class="divider-dot" />
      </div>

      <blockquote v-if="quote" class="intro-quote">
        <span class="quote-text">“{{ quote }}”</span>
        <cite v-if="quoteAuthor" class="quote-author">—— {{ quoteAuthor }}</cite>
      </blockquote>

      <p
        v-for="(text, idx) in paragraphs"
        :key="idx"
        class="intro-paragraph"
      >
        {{ text }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.section-intro {
  max-width: 860px;
  margin: 0 auto;
  padding: 72px 24px 44px;
  text-align: center;
}

.intro-meta {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.intro-index {
  font-size: 12px;
  letter-spacing: 3px;
  color: var(--color-primary);
  font-weight: 700;
}

.intro-eyebrow {
  font-size: 12px;
  letter-spacing: 4px;
  color: var(--color-ink-light);
}

.intro-title {
  font-size: clamp(26px, 3.2vw, 34px);
  letter-spacing: 5px;
  color: var(--color-ink);
  margin-bottom: 18px;
}

.intro-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: 0 auto 26px;
  width: 140px;
}

.intro-divider::before,
.intro-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--color-border-strong);
}

.divider-dot {
  width: 7px;
  height: 7px;
  transform: rotate(45deg);
  background: var(--color-primary);
}

.intro-quote {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  gap: 8px 14px;
  margin: 0 auto 24px;
  padding: 10px 22px;
  border-top: 1px solid rgba(140, 45, 25, 0.2);
  border-bottom: 1px solid rgba(140, 45, 25, 0.2);
  background: rgba(252, 250, 245, 0.55);
}

.quote-text {
  font-size: 15px;
  letter-spacing: 2px;
  color: var(--color-ink);
  font-weight: 500;
}

.quote-author {
  font-style: normal;
  font-size: 12.5px;
  letter-spacing: 1.5px;
  color: var(--color-primary);
}

.intro-paragraph {
  font-size: 16px;
  color: var(--color-ink-muted);
  line-height: 2;
  margin-bottom: 14px;
}

.intro-paragraph:last-child {
  margin-bottom: 0;
}
</style>
