<script setup>
import { ref, onMounted } from 'vue'
import { fetchBuildings } from '../api/buildingApi'
import { heroSlides, storySlides } from '../data/homeSlides'
import HeroCarousel from '../components/home/HeroCarousel.vue'
import ScrollBackdrop from '../components/home/ScrollBackdrop.vue'
import EditorialPreface from '../components/home/EditorialPreface.vue'
import SectionIntro from '../components/home/SectionIntro.vue'
import ChinaMap3D from '../components/home/ChinaMap3D.vue'
import StoryCarousel from '../components/home/StoryCarousel.vue'
import ArchitectureBlueprint from '../components/home/ArchitectureBlueprint.vue'
import TimberCraftGame from '../components/home/TimberCraftGame.vue'
import LiteraryQuotesBand from '../components/home/LiteraryQuotesBand.vue'
import HeritageLivePulse from '../components/home/HeritageLivePulse.vue'

const buildingList = ref([])

onMounted(async () => {
  buildingList.value = await fetchBuildings()
})

const mapIntroParagraphs = [
  '中国传统建筑并非孤立的土木构造，而是随山川地理、气候水土与朝代礼制生长出来的文明印记。北国宫殿庄严中正，江南园林曲水清雅，晋北木塔凌风千年，洞庭名楼临湖高耸，雪域红宫依山叠起。',
  '下方是一幅可交互的 2.5D 山河沙盘：你可以拖拽旋转视角、浏览不同地域的营造脉络，或直接点击地图上的古建筑微缩地标，步入对应建筑的高清细部志卷与答题集章页。'
]

const storyIntroParagraphs = [
  '如果说山河舆图展现了中国古建筑在广袤九州间的空间格局，那么隐藏在飞檐、斗拱、敞肩石拱与花窗曲廊之间的细部营造，则是古代匠人留给岁月的情书。',
  '点击下方左右箭头（或使用键盘方向键），切换赏析不同古建筑最具代表性的经典构法与人文解说，读懂一木一石背后的东方美学。'
]

const blueprintIntroParagraphs = [
  '看懂中国古建筑，不必先背诵繁复的朝代年表——自上而下读清“屋面举折、斗拱铺作、抬梁柱网、须弥台基”四重骨骼，再对照五种经典屋顶的礼制等级，便能一眼识透宫殿、佛塔与名楼的营造密码。',
  '下方是一幅《营造法式》风格的交互式白描图谱：悬停或点击立面结构层、切换五式屋顶剪影，即可即时对照本站真实古建案例。'
]

const gameIntroParagraphs = [
  '纸上得来终觉浅，何不亲手做一回古代大木作匠师？中国古建筑最令人惊叹之处，在于数以万计的木构件全凭凹凸榫卯咬合、不施一钉一铆，却能凭柔韧的摩擦阻尼历经数百年强震而不倾。',
  '从防拉脱的燕尾榫，到一钉不用的梁柱穿插落销，再到亲手筑起一朵五铺作斗拱并直面 7 级地震试炼——在指尖感受古人“以柔克刚”的千年力学智慧。'
]
</script>

<template>
  <div class="home-view">
    <!-- 1. 首屏大图轮播 -->
    <div id="section-hero" class="section-anchor">
      <HeroCarousel :slides="heroSlides" />
    </div>

    <!-- 中式卷轴装裱容器（包裹下方文字、地图与图文轮播） -->
    <div class="scroll-stage">
      <ScrollBackdrop />

      <div class="scroll-content">
        <!-- 卷首人文序言与四重气韵导读 -->
        <div id="section-preface" class="section-anchor">
          <EditorialPreface />
        </div>

        <!-- 2. 第一段文字说明 -->
        <div id="section-map-intro" class="section-anchor">
          <SectionIntro
            index-label="01 / 寻 迹 山 河"
            eyebrow="GEOGRAPHY OF HERITAGE"
            title="循着山河脉络，遇见传世古建"
            quote="天有时，地有气，材有美，工有巧，合此四者，然后可以为良。"
            quote-author="《考工记》"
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
            quote="凡构屋之制，皆以材为祖。"
            quote-author="北宋 · 李诫《营造法式》"
            :paragraphs="storyIntroParagraphs"
          />
        </div>

        <!-- 5. 左右箭头图文联动轮播 -->
        <div id="section-story-carousel" class="section-anchor">
          <StoryCarousel :slides="storySlides" />
        </div>

        <!-- 6. 第三段文字说明：营造白描图谱引言 -->
        <div id="section-blueprint-intro" class="section-anchor">
          <SectionIntro
            index-label="03 / 营 造 图 谱"
            eyebrow="ARCHITECTURAL BLUEPRINT"
            title="识构知礼，读懂四重木构与五式屋顶"
            quote="以材分定广狭，以举折成反宇。"
            quote-author="宋代官式大木作纲要"
            :paragraphs="blueprintIntroParagraphs"
          />
        </div>

        <!-- 7. 营造图谱 · 交互式大木作白描解剖与五式屋顶谱系 -->
        <div id="section-architecture-blueprint" class="section-anchor">
          <ArchitectureBlueprint />
        </div>

        <!-- 8. 第四段文字说明：木构工坊小游戏引言 -->
        <div id="section-timber-game-intro" class="section-anchor">
          <SectionIntro
            index-label="04 / 木 构 工 坊"
            eyebrow="INTERACTIVE TIMBER WORKSHOP"
            title="亲手拼合榫卯斗拱，直面千年抗震试炼"
            quote="墙倒屋不塌，榫合千载牢。"
            quote-author="中国大木作传统匠谚"
            :paragraphs="gameIntroParagraphs"
          />
        </div>

        <!-- 9. 木构工坊 · 榫卯与斗拱交互小游戏 -->
        <div id="section-timber-game" class="section-anchor">
          <TimberCraftGame />
        </div>

        <!-- 10. 典籍与诗文里的古建回响 -->
        <div id="section-literary-quotes" class="section-anchor">
          <LiteraryQuotesBand />
        </div>
      </div>
    </div>

    <!-- 10. 九州寻迹 · 实时数据库统计、六印印谱入口与访客札记动态 -->
    <div id="section-live-pulse" class="section-anchor">
      <HeritageLivePulse />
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
