import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import {
  buildBuildingMiniature,
  createMiniaturePalette,
  resolveBuildingIconType
} from './buildingMarkerFactory'

/**
 * 博物馆展陈级 2.5D Three.js 中国古建筑山河沙盘引擎
 * ---------------------------------------------------------
 * 优化亮点：
 * 1. 精准对齐浮雕顶面标高（TOP_Y = EXTRUDE_DEPTH + BEVEL_THICKNESS），
 *    省界轮廓线清晰浮于顶面之上，并增加底部外缘鎏金轮廓光与悬停高亮抬升效果。
 * 2. 完整输出 34 个省级行政区的古风简称与精准校偏坐标，供前端叠加超清宋体省名。
 * 3. 支持省份悬停联动高亮（微幅浮起 + 暖金轮廓边）与点击展开地区档案。
 * 4. 保留 china.json 全部 35 个要素（34 省级行政区 + 1 附加海域边界线）。
 */

/** 省级行政区精简雅称映射 */
const SHORT_PROVINCE_NAMES = {
  110000: '北京',
  120000: '天津',
  130000: '河北',
  140000: '山西',
  150000: '内蒙古',
  210000: '辽宁',
  220000: '吉林',
  230000: '黑龙江',
  310000: '上海',
  320000: '江苏',
  330000: '浙江',
  340000: '安徽',
  350000: '福建',
  360000: '江西',
  370000: '山东',
  410000: '河南',
  420000: '湖北',
  430000: '湖南',
  440000: '广东',
  450000: '广西',
  460000: '海南',
  500000: '重庆',
  510000: '四川',
  520000: '贵州',
  530000: '云南',
  540000: '西藏',
  610000: '陕西',
  620000: '甘肃',
  630000: '青海',
  640000: '宁夏',
  650000: '新疆',
  710000: '台湾',
  810000: '香港',
  820000: '澳门'
}

/** 针对形状狭长或密集区域的省名锚点微调（避免重叠并落于版图重心） */
const PROVINCE_LABEL_ANCHORS = {
  110000: [116.4, 40.25],
  120000: [117.75, 39.0],
  130000: [115.6, 38.4],
  150000: [113.8, 43.6],
  620000: [101.6, 37.8],
  440000: [113.5, 23.4],
  810000: [115.1, 22.15],
  820000: [112.9, 21.85],
  310000: [122.05, 31.15],
  710000: [121.0, 23.7]
}

/** 面积极小的特区/直辖市，在俯瞰略图时默认弱化，仅在正视或选中时突出显示 */
const COMPACT_PROVINCES = new Set(['120000', '310000', '810000', '820000'])

function getShortProvinceName(adcode, fullName) {
  if (SHORT_PROVINCE_NAMES[adcode]) return SHORT_PROVINCE_NAMES[adcode]
  return String(fullName || '')
    .replace(/(壮族|回族|维吾尔)?自治区|特别行政区|省|市/g, '')
    .trim()
}

function isValidPosition(value) {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number'
  )
}

function walkCoordinates(value, visit) {
  if (isValidPosition(value)) {
    visit(value[0], value[1])
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      walkCoordinates(item, visit)
    }
  }
}

/** 构建放大后的 Web Mercator 投影（让中国轮廓饱满铺满画幅） */
function createProjection(features) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const feature of features) {
    const name = String(feature?.properties?.name || '').trim()
    if (!name || !feature?.geometry?.coordinates) continue

    walkCoordinates(feature.geometry.coordinates, (lng, lat) => {
      const clampedLat = Math.max(-85, Math.min(85, lat))
      const x = (lng * Math.PI) / 180
      const y = Math.log(Math.tan(Math.PI / 4 + (clampedLat * Math.PI) / 360))
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    })
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    throw new Error('地图数据不含有效经纬度坐标')
  }

  const centerX = (minX + maxX) / 2
  const centerY = (minY + maxY) / 2
  // 放大到 45 个场景单位，让中国版图轮廓更恢宏
  const scale = 45 / Math.max(maxX - minX, maxY - minY)

  return (lng, lat) => {
    const clampedLat = Math.max(-85, Math.min(85, lat))
    const x = (lng * Math.PI) / 180
    const y = Math.log(Math.tan(Math.PI / 4 + (clampedLat * Math.PI) / 360))
    return new THREE.Vector3((x - centerX) * scale, 0, -(y - centerY) * scale)
  }
}

function extractPolygons(feature) {
  const geometry = feature?.geometry
  if (!geometry || !Array.isArray(geometry.coordinates)) return []
  if (geometry.type === 'Polygon') return [geometry.coordinates]
  if (geometry.type === 'MultiPolygon') return geometry.coordinates
  return []
}

function buildShapeFromRings(rings, project) {
  if (!rings[0] || rings[0].length < 3) return null

  // 注意：ExtrudeGeometry 绕 X 轴旋转 -90°（X'=X, Y'=Z, Z'=-Y），
  // 因此传入 -p.z，旋转后 Z'=-(-p.z)=p.z，与省界轮廓线及建筑坐标完全吻合、不发生南北镜像。
  const createPath = (positions) => {
    const path = new THREE.Path()
    positions.forEach((pt, idx) => {
      const p = project(pt[0], pt[1])
      if (idx === 0) path.moveTo(p.x, -p.z)
      else path.lineTo(p.x, -p.z)
    })
    path.closePath()
    return path
  }

  const shape = new THREE.Shape()
  rings[0].forEach((pt, idx) => {
    const p = project(pt[0], pt[1])
    if (idx === 0) shape.moveTo(p.x, -p.z)
    else shape.lineTo(p.x, -p.z)
  })
  shape.closePath()

  for (const hole of rings.slice(1)) {
    if (hole.length >= 3) shape.holes.push(createPath(hole))
  }
  return shape
}

function createBorderLineGeometry(points, project, y) {
  const vertices = []
  for (let i = 0; i < points.length - 1; i++) {
    const a = project(points[i][0], points[i][1])
    const b = project(points[i + 1][0], points[i + 1][1])
    vertices.push(a.x, y, a.z, b.x, y, b.z)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  return geometry
}

/** 赋予各省清雅的古玉 / 绢帛明暗层次，增强相邻省份轮廓辨识度 */
function getProvinceTone(adcode) {
  const palette = ['#ddd4bf', '#e6decb', '#d3c9b2', '#ebe4d2', '#d7ceb8', '#e1d8c4']
  const num = Number(adcode) || 0
  // 使用质数步长打散相邻编码，避免相邻省份撞色
  return palette[Math.abs(num * 7 + 3) % palette.length]
}

export async function createChinaMapScene(canvas, buildings, options = {}) {
  const response = await fetch('/data/china.json')
  if (!response.ok) {
    throw new Error(`中国省界数据加载失败 (${response.status})`)
  }
  const geoData = await response.json()
  if (!Array.isArray(geoData.features) || geoData.features.length < 30) {
    throw new Error('中国省界数据不完整，无法绘制地图')
  }

  let disposed = false
  let visible = true
  let frameId = 0
  let userInteracted = false
  let autoDrift = options.autoDrift ?? true
  let currentPerspective = 'tilted'

  // 1. 渲染器、场景与相机
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 260)

  const defaultPose = {
    position: [0, 27.5, 28.5],
    target: [0, 0.6, 1.4]
  }

  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.065
  controls.enablePan = false
  controls.enableRotate = true
  controls.enableZoom = options.enableZoom ?? false
  controls.minDistance = 24
  controls.maxDistance = 76
  controls.minPolarAngle = 0.16
  controls.maxPolarAngle = 1.24

  const setPose = (position, target) => {
    camera.position.set(...position)
    controls.target.set(...target)
    controls.update()
    emitOverlayPositions()
  }

  // 2. 松烟黛青展厅光影（更立体的侧逆光勾勒省界浮雕）
  scene.add(new THREE.HemisphereLight(0xfff7e8, 0x223640, 1.5))

  const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.75)
  keyLight.position.set(-24, 38, 25)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(1024, 1024)
  keyLight.shadow.camera.left = -38
  keyLight.shadow.camera.right = 38
  keyLight.shadow.camera.top = 38
  keyLight.shadow.camera.bottom = -36
  keyLight.shadow.normalBias = 0.025
  scene.add(keyLight)

  const rimLight = new THREE.DirectionalLight(0xe5c27e, 1.35)
  rimLight.position.set(28, 22, -26)
  scene.add(rimLight)

  const coolFill = new THREE.DirectionalLight(0x7caab2, 0.92)
  coolFill.position.set(0, 12, 34)
  scene.add(coolFill)

  const allGeometries = new Set()
  const allMaterials = new Set()

  // 3. 展厅地面：松烟黛青底座 + 同心鎏金罗盘经纬环
  const floorGroup = new THREE.Group()
  floorGroup.position.y = -0.16
  scene.add(floorGroup)

  const floorDiscGeo = new THREE.CircleGeometry(54, 72)
  floorDiscGeo.rotateX(-Math.PI / 2)
  allGeometries.add(floorDiscGeo)
  const floorDiscMat = new THREE.MeshStandardMaterial({
    color: '#142026',
    roughness: 0.92,
    metalness: 0.08,
    transparent: true,
    opacity: 0.9
  })
  allMaterials.add(floorDiscMat)
  const floorDisc = new THREE.Mesh(floorDiscGeo, floorDiscMat)
  floorDisc.receiveShadow = true
  floorGroup.add(floorDisc)

  const ringRadii = [19, 28, 36.5, 45]
  ringRadii.forEach((r, idx) => {
    const ringGeo = new THREE.RingGeometry(r, r + (idx === 2 ? 0.14 : 0.07), 96)
    ringGeo.rotateX(-Math.PI / 2)
    allGeometries.add(ringGeo)
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#cfa96c',
      transparent: true,
      opacity: idx === 2 ? 0.24 : 0.12,
      side: THREE.DoubleSide
    })
    allMaterials.add(ringMat)
    const ringMesh = new THREE.Mesh(ringGeo, ringMat)
    ringMesh.position.y = 0.02
    floorGroup.add(ringMesh)
  })

  const spokes = []
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    spokes.push(
      Math.cos(angle) * 19,
      0.02,
      Math.sin(angle) * 19,
      Math.cos(angle) * 45,
      0.02,
      Math.sin(angle) * 45
    )
  }
  const spokeGeo = new THREE.BufferGeometry()
  spokeGeo.setAttribute('position', new THREE.Float32BufferAttribute(spokes, 3))
  allGeometries.add(spokeGeo)
  const spokeMat = new THREE.LineBasicMaterial({
    color: '#cfa96c',
    transparent: true,
    opacity: 0.12
  })
  allMaterials.add(spokeMat)
  floorGroup.add(new THREE.LineSegments(spokeGeo, spokeMat))

  // 4. 拉伸构建清晰浮雕感的中国 34 省板块（精准计算顶面高度避免轮廓线被遮挡）
  const project = createProjection(geoData.features)
  const chinaGroup = new THREE.Group()
  chinaGroup.name = 'China_Province_Relief'
  scene.add(chinaGroup)

  const EXTRUDE_DEPTH = 1.12
  const BEVEL_SIZE = 0.016
  const BEVEL_THICKNESS = 0.024
  const TOP_Y = EXTRUDE_DEPTH + BEVEL_THICKNESS // 1.144，真实顶面标高

  // 底部环绕暖金衬廓（勾勒全国版图与岛屿边缘）
  const baseContourMat = new THREE.LineBasicMaterial({
    color: '#dfbe7e',
    transparent: true,
    opacity: 0.34
  })
  // 附加海域界线（第 35 个要素：100000_JD）
  const extraLineMaterial = new THREE.LineBasicMaterial({
    color: '#dec082',
    transparent: true,
    opacity: 0.72
  })
  allMaterials.add(baseContourMat)
  allMaterials.add(extraLineMaterial)

  const buildingRegionSet = new Set(
    buildings.map((b) => String(b.regionCode || '')).filter(Boolean)
  )

  const provinceRegistry = new Map()
  const provinceMeshes = []
  const provinceLabelAnchors = []

  for (const feature of geoData.features) {
    const props = feature.properties || {}
    const regionName = typeof props.name === 'string' ? props.name.trim() : ''
    const regionCode = props.adcode ? String(props.adcode) : ''
    const polys = extractPolygons(feature)

    if (!regionName) {
      for (const poly of polys) {
        for (const ring of poly) {
          const lineGeo = createBorderLineGeometry(ring, project, 0.2)
          allGeometries.add(lineGeo)
          chinaGroup.add(new THREE.LineSegments(lineGeo, extraLineMaterial))
        }
      }
      continue
    }

    let entry = provinceRegistry.get(regionCode)
    if (!entry) {
      const hasBuilding = buildingRegionSet.has(regionCode)
      const baseColor = hasBuilding ? '#f3ebd8' : getProvinceTone(regionCode)
      const provinceGroup = new THREE.Group()
      chinaGroup.add(provinceGroup)

      const topMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.82,
        metalness: 0.04,
        emissive: hasBuilding ? '#5e4422' : '#000000',
        emissiveIntensity: hasBuilding ? 0.14 : 0
      })
      const sideMat = new THREE.MeshStandardMaterial({
        color: '#8f7247',
        roughness: 0.68,
        metalness: 0.2
      })
      // 每省独享轮廓线材质，方便悬停或选中时单独点亮鎏金边！
      const borderMat = new THREE.LineBasicMaterial({
        color: hasBuilding ? '#7c5b30' : '#6a5842',
        transparent: true,
        opacity: hasBuilding ? 0.9 : 0.76
      })

      allMaterials.add(topMat)
      allMaterials.add(sideMat)
      allMaterials.add(borderMat)

      const shortName = getShortProvinceName(regionCode, regionName)
      const rawCoord =
        PROVINCE_LABEL_ANCHORS[regionCode] ||
        (isValidPosition(props.centroid) ? props.centroid : props.center)

      const labelPos = isValidPosition(rawCoord)
        ? project(rawCoord[0], rawCoord[1])
        : null

      entry = {
        code: regionCode,
        name: regionName,
        shortName,
        baseColor,
        hasBuilding,
        group: provinceGroup,
        meshes: [],
        topMat,
        sideMat,
        borderMat,
        baseYOffset: hasBuilding ? 0.06 : 0,
        targetYOffset: hasBuilding ? 0.06 : 0,
        labelPos,
        compact: COMPACT_PROVINCES.has(regionCode)
      }
      provinceGroup.position.y = entry.baseYOffset
      provinceRegistry.set(regionCode, entry)

      if (labelPos) {
        provinceLabelAnchors.push(entry)
      }
    }

    for (const poly of polys) {
      const shape = buildShapeFromRings(poly, project)
      if (!shape) continue

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: EXTRUDE_DEPTH,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: BEVEL_SIZE,
        bevelThickness: BEVEL_THICKNESS,
        curveSegments: 1
      })
      extrudeGeo.rotateX(-Math.PI / 2)
      extrudeGeo.computeVertexNormals()
      allGeometries.add(extrudeGeo)

      const mesh = new THREE.Mesh(extrudeGeo, [entry.topMat, entry.sideMat])
      mesh.castShadow = true
      mesh.receiveShadow = true
      mesh.userData = { regionCode, regionName }

      entry.group.add(mesh)
      entry.meshes.push(mesh)
      provinceMeshes.push(mesh)

      // 顶面清晰轮廓线（严格高于 TOP_Y = 1.144，彻底根除轮廓被遮挡问题）
      for (const ring of poly) {
        const topLineGeo = createBorderLineGeometry(ring, project, TOP_Y + 0.022)
        allGeometries.add(topLineGeo)
        const topBorder = new THREE.LineSegments(topLineGeo, entry.borderMat)
        topBorder.renderOrder = 4
        entry.group.add(topBorder)

        // 底部外缘淡金浮雕投影轮廓
        const botLineGeo = createBorderLineGeometry(ring, project, 0.02)
        allGeometries.add(botLineGeo)
        const botBorder = new THREE.LineSegments(botLineGeo, baseContourMat)
        chinaGroup.add(botBorder)
      }
    }
  }

  // 5. 古建筑「一建一貌」3D 微缩地标 + 柔金扩散涟漪 + 细金定位光丝
  const markerEntries = []
  const markerPickables = []
  const hoverTargets = []

  const palette = createMiniaturePalette(allMaterials)
  const rippleGeo = new THREE.RingGeometry(0.92, 1.06, 48)
  rippleGeo.rotateX(-Math.PI / 2)
  const hitGeo = new THREE.SphereGeometry(1.26, 10, 8)
  const beamGeo = new THREE.CylinderGeometry(0.016, 0.016, 1.4, 8)
  allGeometries.add(rippleGeo)
  allGeometries.add(hitGeo)
  allGeometries.add(beamGeo)

  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false
  })
  allMaterials.add(hitMat)

  for (const building of buildings) {
    if (!Array.isArray(building.coordinate) || building.coordinate.length < 2) continue
    const pos = project(building.coordinate[0], building.coordinate[1])
    const provinceEntry = provinceRegistry.get(String(building.regionCode || ''))
    const baseY = TOP_Y + (provinceEntry?.baseYOffset || 0) + 0.025
    const iconType = resolveBuildingIconType(building)

    const group = new THREE.Group()
    group.position.set(pos.x, baseY, pos.z)

    // 柔金扩散水波纹环
    const rippleMat = new THREE.MeshBasicMaterial({
      color: '#edd08d',
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    })
    allMaterials.add(rippleMat)
    const ripple = new THREE.Mesh(rippleGeo, rippleMat)
    ripple.position.y = 0.02
    ripple.userData = { building }
    group.add(ripple)

    // 构建升级后的 3D 微缩建筑模型（自带玉璧鎏金底座）
    const { model, glowMat, labelOffsetY } = buildBuildingMiniature(
      building,
      palette,
      allGeometries,
      allMaterials
    )
    model.position.y = 0.02
    group.add(model)

    // 悬停时柔和点亮的竖直细金导引丝
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#f5d896',
      transparent: true,
      opacity: 0.22
    })
    allMaterials.add(beamMat)
    const beam = new THREE.Mesh(beamGeo, beamMat)
    beam.position.y = labelOffsetY * 0.55
    group.add(beam)

    // 透明碰撞热区
    const hit = new THREE.Mesh(hitGeo, hitMat)
    hit.position.y = 0.9
    hit.userData = { building }
    group.add(hit)

    scene.add(group)
    markerPickables.push(hit)
    hoverTargets.push(hit, ripple, ...model.children)

    markerEntries.push({
      id: building.id,
      building,
      iconType,
      position: pos,
      baseY,
      labelOffsetY,
      model,
      glowMat,
      beamMat,
      ripple,
      phaseOffset: markerEntries.length * 1.15
    })
  }

  // 6. 串联各地古建筑的鎏金文化脉络弧线
  if (markerEntries.length >= 2) {
    const hub = markerEntries[0]
    const arcMat = new THREE.LineBasicMaterial({
      color: '#e6c37d',
      transparent: true,
      opacity: 0.26
    })
    allMaterials.add(arcMat)

    for (let i = 1; i < markerEntries.length; i++) {
      const target = markerEntries[i]
      const start = new THREE.Vector3(hub.position.x, hub.baseY + 0.45, hub.position.z)
      const end = new THREE.Vector3(target.position.x, target.baseY + 0.45, target.position.z)
      const mid = start.clone().lerp(end, 0.5)
      const dist = start.distanceTo(end)
      mid.y += Math.min(Math.max(dist * 0.25, 2.2), 6.0)

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
      const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36))
      allGeometries.add(arcGeo)
      scene.add(new THREE.Line(arcGeo, arcMat))
    }
  }

  // 7. 古建筑标点 + 34 省省名屏幕坐标同步投影推送
  let hoveredBuildingId = ''
  let hoveredRegionCode = ''
  let selectedRegionCode = ''

  function updateProvinceVisualStates() {
    for (const [code, entry] of provinceRegistry) {
      const isSelected = Boolean(selectedRegionCode) && code === selectedRegionCode
      const isHovered = Boolean(hoveredRegionCode) && code === hoveredRegionCode

      if (isSelected) {
        entry.topMat.color.set('#c46243')
        entry.topMat.emissive.set('#5e1d10')
        entry.topMat.emissiveIntensity = 0.34
        entry.sideMat.color.set('#dfc082')
        entry.borderMat.color.set('#f8dfa5')
        entry.borderMat.opacity = 1
        entry.targetYOffset = 0.26
      } else if (isHovered) {
        entry.topMat.color.set('#f7efd9')
        entry.topMat.emissive.set('#78572a')
        entry.topMat.emissiveIntensity = 0.24
        entry.sideMat.color.set('#cfa96c')
        entry.borderMat.color.set('#f3d28e')
        entry.borderMat.opacity = 0.96
        entry.targetYOffset = entry.baseYOffset + 0.14
      } else {
        entry.topMat.color.set(entry.baseColor)
        entry.topMat.emissive.set(entry.hasBuilding ? '#5e4422' : '#000000')
        entry.topMat.emissiveIntensity = entry.hasBuilding ? 0.14 : 0
        entry.sideMat.color.set('#8f7247')
        entry.borderMat.color.set(entry.hasBuilding ? '#7c5b30' : '#6a5842')
        entry.borderMat.opacity = entry.hasBuilding ? 0.9 : 0.76
        entry.targetYOffset = entry.baseYOffset
      }
    }
  }

  function computeMarkerScreenPositions() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return []

    return markerEntries.map((entry) => {
      const world = entry.position.clone()
      world.y = entry.baseY + entry.labelOffsetY + 0.28
      world.project(camera)
      return {
        id: entry.id,
        building: entry.building,
        x: ((world.x + 1) * width) / 2,
        y: ((1 - world.y) * height) / 2,
        hovered: hoveredBuildingId === entry.id,
        visible:
          world.z > -1 &&
          world.z < 1 &&
          Math.abs(world.x) < 1.05 &&
          Math.abs(world.y) < 1.05
      }
    })
  }

  function computeProvinceScreenPositions() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return []

    return provinceLabelAnchors.map((entry) => {
      const world = entry.labelPos.clone()
      world.y = TOP_Y + entry.group.position.y + 0.06
      world.project(camera)
      const isSelected = selectedRegionCode === entry.code
      const isHovered = hoveredRegionCode === entry.code
      // 极小特区在立体俯瞰时避免与珠三角/京津文字打架，正视全图或悬停选中时清晰显现
      const showCompact =
        !entry.compact || currentPerspective === 'top' || isSelected || isHovered

      return {
        code: entry.code,
        name: entry.name,
        shortName: entry.shortName,
        hasBuilding: entry.hasBuilding,
        selected: isSelected,
        hovered: isHovered,
        x: ((world.x + 1) * width) / 2,
        y: ((1 - world.y) * height) / 2,
        visible:
          showCompact &&
          world.z > -1 &&
          world.z < 1 &&
          Math.abs(world.x) < 1.02 &&
          Math.abs(world.y) < 1.02
      }
    })
  }

  function emitOverlayPositions() {
    if (typeof options.onMarkersUpdate === 'function') {
      options.onMarkersUpdate(computeMarkerScreenPositions())
    }
    if (typeof options.onProvincesUpdate === 'function') {
      options.onProvincesUpdate(computeProvinceScreenPositions())
    }
  }

  // 8. 交互拾取（点击建筑直达详情；悬停/点击省份高亮与档案联动）
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let pointerDown = null

  function updatePointer(event) {
    const rect = canvas.getBoundingClientRect()
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  }

  function handlePointerDown(event) {
    userInteracted = true
    pointerDown = { x: event.clientX, y: event.clientY, id: event.pointerId }
  }

  function handlePointerUp(event) {
    if (!pointerDown || pointerDown.id !== event.pointerId) return
    const moveDist = Math.hypot(
      event.clientX - pointerDown.x,
      event.clientY - pointerDown.y
    )
    pointerDown = null
    if (moveDist > 5) return

    updatePointer(event)
    raycaster.setFromCamera(pointer, camera)

    const hits = raycaster.intersectObjects(
      [...markerPickables, ...provinceMeshes],
      false
    )
    const hitObject = hits[0]?.object
    if (!hitObject) return

    if (hitObject.userData?.building) {
      options.onBuildingSelect?.(hitObject.userData.building)
      return
    }

    if (hitObject.userData?.regionCode) {
      const { regionCode, regionName } = hitObject.userData
      setRegion(regionCode)
      options.onRegionSelect?.({ code: regionCode, name: regionName })
    }
  }

  function handlePointerMove(event) {
    updatePointer(event)
    raycaster.setFromCamera(pointer, camera)

    const markerHits = raycaster.intersectObjects(hoverTargets, false)
    const hitBuilding = markerHits[0]?.object?.userData?.building
    const nextBuildingId = hitBuilding ? hitBuilding.id : ''

    let nextRegionCode = ''
    if (!nextBuildingId) {
      const provHits = raycaster.intersectObjects(provinceMeshes, false)
      nextRegionCode = provHits[0]?.object?.userData?.regionCode || ''
    }

    const changed =
      nextBuildingId !== hoveredBuildingId || nextRegionCode !== hoveredRegionCode
    hoveredBuildingId = nextBuildingId
    hoveredRegionCode = nextRegionCode

    if (changed) {
      updateProvinceVisualStates()
      emitOverlayPositions()
    }

    canvas.style.cursor =
      hoveredBuildingId || hoveredRegionCode ? 'pointer' : 'grab'
  }

  function handlePointerLeave() {
    if (hoveredBuildingId || hoveredRegionCode) {
      hoveredBuildingId = ''
      hoveredRegionCode = ''
      updateProvinceVisualStates()
      emitOverlayPositions()
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown)
  canvas.addEventListener('pointerup', handlePointerUp)
  canvas.addEventListener('pointermove', handlePointerMove)
  canvas.addEventListener('pointerleave', handlePointerLeave)
  controls.addEventListener('change', emitOverlayPositions)

  const handleResize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    emitOverlayPositions()
  }

  const resizeObserver = new ResizeObserver(handleResize)
  resizeObserver.observe(canvas)

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting)
  })
  intersectionObserver.observe(canvas)

  function setRegion(regionCode) {
    selectedRegionCode = regionCode || ''
    updateProvinceVisualStates()
    emitOverlayPositions()
  }

  setPose(defaultPose.position, defaultPose.target)
  handleResize()

  // 9. 动画循环（省份柔和浮起 + 3D 微缩地标呼吸动效 + 电影感巡航）
  const startTime = performance.now()

  function animate(now) {
    if (disposed) return
    frameId = requestAnimationFrame(animate)
    if (!visible || document.hidden) return

    const elapsed = (now - startTime) * 0.001

    if (autoDrift && !userInteracted) {
      camera.position.x = Math.sin(elapsed * 0.14) * 4.2
      camera.position.z = 28.5 + Math.cos(elapsed * 0.14) * 1.1
      camera.lookAt(controls.target)
      emitOverlayPositions()
    } else {
      controls.update()
    }

    // 省份悬停/选中平滑抬升插值
    for (const entry of provinceRegistry.values()) {
      const diff = entry.targetYOffset - entry.group.position.y
      if (Math.abs(diff) > 0.001) {
        entry.group.position.y += diff * 0.16
      }
    }

    for (const entry of markerEntries) {
      const isHovered = hoveredBuildingId === entry.id
      if (entry.iconType === 'pagoda' || entry.iconType === 'garden') {
        entry.model.rotation.y = elapsed * 0.36 + entry.phaseOffset
      } else {
        entry.model.rotation.y = Math.sin(elapsed * 0.45 + entry.phaseOffset) * 0.22
      }

      const targetY = 0.02 + (isHovered ? 0.32 : 0)
      entry.model.position.y += (targetY - entry.model.position.y) * 0.14

      const targetScale = isHovered ? 1.24 : 1
      const nextScale = entry.model.scale.x + (targetScale - entry.model.scale.x) * 0.14
      entry.model.scale.setScalar(nextScale)

      entry.glowMat.emissiveIntensity = isHovered ? 1.55 : 0.72
      entry.beamMat.opacity += ((isHovered ? 0.65 : 0.18) - entry.beamMat.opacity) * 0.15

      const t = (elapsed * 0.46 + entry.phaseOffset * 0.23) % 1
      entry.ripple.scale.setScalar(1 + t * 1.75)
      entry.ripple.material.opacity = (1 - t) * (isHovered ? 0.92 : 0.56)
    }

    renderer.render(scene, camera)
  }

  frameId = requestAnimationFrame(animate)

  return {
    setPerspective(mode) {
      userInteracted = true
      currentPerspective = mode
      if (mode === 'top') {
        setPose([0, 53, 2.8], [0, 0, 1.2])
      } else {
        setPose(defaultPose.position, defaultPose.target)
      }
    },
    resetView() {
      currentPerspective = 'tilted'
      setRegion('')
      userInteracted = false
      setPose(defaultPose.position, defaultPose.target)
    },
    setAutoDrift(enabled) {
      autoDrift = enabled
      if (enabled) userInteracted = false
    },
    setHovered(buildingId) {
      hoveredBuildingId = buildingId || ''
      emitOverlayPositions()
    },
    setHoveredRegion(regionCode) {
      hoveredRegionCode = regionCode || ''
      updateProvinceVisualStates()
      emitOverlayPositions()
    },
    setRegion,
    dispose() {
      disposed = true
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      controls.removeEventListener('change', emitOverlayPositions)
      controls.dispose()
      canvas.removeEventListener('pointerdown', handlePointerDown)
      canvas.removeEventListener('pointerup', handlePointerUp)
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerleave', handlePointerLeave)
      canvas.style.cursor = ''
      for (const geo of allGeometries) geo.dispose()
      for (const mat of allMaterials) mat.dispose()
      renderer.dispose()
    }
  }
}
