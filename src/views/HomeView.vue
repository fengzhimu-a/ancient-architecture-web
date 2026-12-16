<script setup>
import { ref, onMounted } from 'vue'
import { fetchBuildings } from '../api/buildingApi'
import { heroSlides, storySlides } from '../data/homeSlides'
import HeroCarousel from '../components/home/HeroCarousel.vue'
import ScrollBackdrop from '../components/home/ScrollBackdrop.vue'
import SectionIntro from '../components/home/SectionIntro.vue'
import ChinaMap3D from '../components/home/ChinaMap3D.vue'
import StoryCarousel from '../components/home/StoryCarousel.vue'
import SectionNavRail from '../components/home/SectionNavRail.vue'

const buildingList = ref([])

const navSections = [
  { id: 'section-hero', label: '首屏', index: '00' },
  { id: 'section-map-intro', label: '寻迹', index: '01' },
  { id: 'china-map-section', label: '山河图', index: '02' },
  { id: 'section-story-intro', label: '匠心', index: '03' },
  { id: 'section-story-carousel', label: '赏析', index: '04' }
]

onMounted(async () => {
  buildingList.value = await fetchBuildings()
})

const mapIntroParagraphs = [
  '中国传统建筑并非孤立的土木构造，而是随山川地理、气候水土与朝代礼制生长出来的文明印记。北国宫殿庄严中正，江南园林曲水清雅，晋北木塔凌风千年，雪域红宫依山叠起。',
  '下方是一幅可交互的 2.5D 山河沙盘：你可以拖动旋转视角，或直接点击地图上标注的古建筑坐标，步入对应建筑的专属介绍页面。'
]

const storyIntroParagraphs = [
  '如果说地图展现了中国古建筑在广袤山河间的空间分布，那么隐藏在檐角、斗拱、石拱与花窗之间的细部营造，则是古代匠人留给时间的情书。',
  '点击下方左右箭头，切换赏析不同古建筑的经典构法与文字解说，读懂一木一石背后的东方智慧。'
]
</script>

<template>
  <div class="home-view">
    <!-- 右侧悬浮竖向章节导览条 -->
    <SectionNavRail :sections="navSections" />

    <!-- 1. 首屏大图轮播 -->
    <div id="section-hero" class="section-anchor">
      <HeroCarousel :slides="heroSlides" />
    </div>

    <!-- 中式卷轴装裱容器（包裹下方文字、地图与图文轮播） -->
    <div class="scroll-stage">
      <ScrollBackdrop />

      <div class="scroll-content">
        <!-- 2. 第一段文字说明 -->
        <div id="section-map-intro" class="section-anchor">
          <SectionIntro
            index-label="01 / 寻 迹 山 河"
            eyebrow="GEOGRAPHY OF HERITAGE"
            title="循着山河脉络，遇见传世古建"
            :paragraphs="mapIntroParagraphs"
          />
        </div>

        <!-- 3. 2.5D Three.js 中国古建筑交互地图 -->
        <div id="china-map-section" class="section-anchor">
          <ChinaMap3D v-if="buildingList.length" :buildings="buildingList" />
        </div>

        <!-- 4. 第二段文字说明 -->
        <div id="section-story-intro" class="section-anchor">
          <SectionIntro
            index-label="02 / 匠 心 营 造"
            eyebrow="CRAFT & STRUCTURE"
            title="一檐一瓦之间，细品营造法式"
            :paragraphs="storyIntroParagraphs"
          />
        </div>

        <!-- 5. 左右箭头图文联动轮播 -->
        <div id="section-story-carousel" class="section-anchor">
          <StoryCarousel :slides="storySlides" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-view {
  width: 100%;
}

.section-anchor,
:deep(#china-map-section) {
  scroll-margin-top: 74px;
}

.scroll-stage {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.scroll-content {
  position: relative;
  z-index: 1;
}
</style>
