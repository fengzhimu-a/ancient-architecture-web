import { ref, computed } from 'vue'
import { fetchStamps, claimStamp } from '../api/buildingApi'
import { allSealCatalog } from '../data/buildingQuizzes'

/**
 * 全局共享的朱砂集章响应式状态
 * 让顶部导航栏「印谱 X/6」、详情页问答卡片与「游学印谱弹窗」实时同步
 */
const stamps = ref([])
const loaded = ref(false)
const dataSource = ref('local') // 'mysql' | 'local'
const passportOpen = ref(false)

export function useStamps() {
  const totalCount = allSealCatalog.length
  const collectedCount = computed(() => stamps.value.length)
  const allCollected = computed(
    () => totalCount > 0 && collectedCount.value >= totalCount
  )

  async function refreshStamps() {
    const res = await fetchStamps()
    stamps.value = res.stamps
    dataSource.value = res.source
    loaded.value = true
    return res.stamps
  }

  function ensureLoaded() {
    if (!loaded.value) {
      return refreshStamps()
    }
    return Promise.resolve(stamps.value)
  }

  function getStampByBuildingId(buildingId) {
    return stamps.value.find((s) => s.buildingId === buildingId) || null
  }

  async function earnStamp(payload) {
    const res = await claimStamp(payload)
    stamps.value = res.stamps
    dataSource.value = res.persistedToDb ? 'mysql' : 'local'
    loaded.value = true
    return res
  }

  function openPassport() {
    passportOpen.value = true
    void refreshStamps()
  }

  function closePassport() {
    passportOpen.value = false
  }

  return {
    stamps,
    dataSource,
    totalCount,
    collectedCount,
    allCollected,
    passportOpen,
    ensureLoaded,
    refreshStamps,
    getStampByBuildingId,
    earnStamp,
    openPassport,
    closePassport
  }
}
