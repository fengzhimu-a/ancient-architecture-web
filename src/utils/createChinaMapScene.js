import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

/**
 * 博物馆展陈级 2.5D Three.js 中国古建筑山河沙盘引擎
 * ---------------------------------------------------------
 * 特性：
 * 1. 保留 china.json 全部 35 个要素（34 省级行政区 + 1 附加边界线）。
 * 2. 修复 MultiPolygon 省份高亮被覆盖问题，按省共享材质并赋予细腻玉石/宣纸明暗层次。
 * 3. 深墨鎏金光影 + 展厅地面罗盘经纬环 + 朱砂光柱与波纹扩散环 + 文化脉络金弧。
 * 4. 默认禁用滚轮缩放以免抢占主页滚动；支持拖拽旋转与轻微自动呼吸巡航。
 */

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
  // 放大到 44 个场景单位，让中国版图在全屏画幅中更有气势
  const scale = 44 / Math.max(maxX - minX, maxY - minY)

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

  // 注意：ExtrudeGeometry 后续会绕 X 轴旋转 -90°（X'=X, Y'=Z, Z'=-Y），
  // 因此这里必须传 -p.z，旋转后 Z'=-(-p.z)=p.z，才能与省界线及建筑坐标完全对齐、不发生南北镜像！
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

/** 按行政区编码赋予极克制的古玉/象牙白明暗微差，在黛青展厅里通透明亮 */
function getProvinceTone(adcode) {
  const palette = ['#ddd6c5', '#e3dccb', '#d7cfbe', '#e7e0d0', '#dcd4c2']
  const num = Number(adcode) || 0
  return palette[Math.abs(num) % palette.length]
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

  // 1. 渲染器、场景与拉近的电影感相机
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
  renderer.toneMappingExposure = 1.18

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 260)

  const defaultPose = {
    position: [0, 27, 29],
    target: [0, 0.6, 1.2]
  }

  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.065
  controls.enablePan = false
  controls.enableRotate = true
  controls.enableZoom = options.enableZoom ?? false
  controls.minDistance = 24
  controls.maxDistance = 76
  controls.minPolarAngle = 0.18
  controls.maxPolarAngle = 1.24

  const setPose = (position, target) => {
    camera.position.set(...position)
    controls.target.set(...target)
    controls.update()
    emitMarkerPositions()
  }

  // 2. 松烟黛青展厅光影（暖白主光 + 鎏金轮廓光 + 青玉环境光）
  scene.add(new THREE.HemisphereLight(0xfff7e6, 0x263942, 1.55))

  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.7)
  keyLight.position.set(-22, 36, 26)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(1024, 1024)
  keyLight.shadow.camera.left = -38
  keyLight.shadow.camera.right = 38
  keyLight.shadow.camera.top = 38
  keyLight.shadow.camera.bottom = -36
  keyLight.shadow.normalBias = 0.025
  scene.add(keyLight)

  const rimLight = new THREE.DirectionalLight(0xd8b87a, 1.25)
  rimLight.position.set(28, 20, -28)
  scene.add(rimLight)

  const coolFill = new THREE.DirectionalLight(0x7ca6ad, 0.9)
  coolFill.position.set(0, 12, 32)
  scene.add(coolFill)

  const allGeometries = new Set()
  const allMaterials = new Set()

  // 3. 展厅地面：松烟黛青底座 + 同心鎏金罗盘经纬环
  const floorGroup = new THREE.Group()
  floorGroup.position.y = -0.18
  scene.add(floorGroup)

  const floorDiscGeo = new THREE.CircleGeometry(52, 72)
  floorDiscGeo.rotateX(-Math.PI / 2)
  allGeometries.add(floorDiscGeo)
  const floorDiscMat = new THREE.MeshStandardMaterial({
    color: '#152127',
    roughness: 0.92,
    metalness: 0.08,
    transparent: true,
    opacity: 0.88
  })
  allMaterials.add(floorDiscMat)
  const floorDisc = new THREE.Mesh(floorDiscGeo, floorDiscMat)
  floorDisc.receiveShadow = true
  floorGroup.add(floorDisc)

  const ringRadii = [19, 28, 36, 44]
  ringRadii.forEach((r, idx) => {
    const ringGeo = new THREE.RingGeometry(r, r + (idx === 2 ? 0.14 : 0.07), 96)
    ringGeo.rotateX(-Math.PI / 2)
    allGeometries.add(ringGeo)
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#c9a66b',
      transparent: true,
      opacity: idx === 2 ? 0.25 : 0.13,
      side: THREE.DoubleSide
    })
    allMaterials.add(ringMat)
    const ringMesh = new THREE.Mesh(ringGeo, ringMat)
    ringMesh.position.y = 0.02
    floorGroup.add(ringMesh)
  })

  // 地面八方位细金线
  const spokes = []
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    spokes.push(
      Math.cos(angle) * 19,
      0.02,
      Math.sin(angle) * 19,
      Math.cos(angle) * 44,
      0.02,
      Math.sin(angle) * 44
    )
  }
  const spokeGeo = new THREE.BufferGeometry()
  spokeGeo.setAttribute('position', new THREE.Float32BufferAttribute(spokes, 3))
  allGeometries.add(spokeGeo)
  const spokeMat = new THREE.LineBasicMaterial({
    color: '#c9a66b',
    transparent: true,
    opacity: 0.13
  })
  allMaterials.add(spokeMat)
  floorGroup.add(new THREE.LineSegments(spokeGeo, spokeMat))

  // 4. 拉伸构建厚重浮雕感中国 34 省板块
  const project = createProjection(geoData.features)
  const chinaGroup = new THREE.Group()
  chinaGroup.name = 'China_Province_Relief'
  scene.add(chinaGroup)

  const EXTRUDE_DEPTH = 1.08

  const borderMaterial = new THREE.LineBasicMaterial({
    color: '#7d694b',
    transparent: true,
    opacity: 0.62
  })
  const extraLineMaterial = new THREE.LineBasicMaterial({
    color: '#d4b270',
    transparent: true,
    opacity: 0.68
  })
  allMaterials.add(borderMaterial)
  allMaterials.add(extraLineMaterial)

  const buildingRegionSet = new Set(
    buildings.map((b) => String(b.regionCode || '')).filter(Boolean)
  )

  const provinceRegistry = new Map()
  const provinceMeshes = []

  for (const feature of geoData.features) {
    const props = feature.properties || {}
    const regionName = typeof props.name === 'string' ? props.name.trim() : ''
    const regionCode = props.adcode ? String(props.adcode) : ''
    const polys = extractPolygons(feature)

    if (!regionName) {
      for (const poly of polys) {
        for (const ring of poly) {
          const lineGeo = createBorderLineGeometry(ring, project, EXTRUDE_DEPTH + 0.04)
          allGeometries.add(lineGeo)
          chinaGroup.add(new THREE.LineSegments(lineGeo, extraLineMaterial))
        }
      }
      continue
    }

    let entry = provinceRegistry.get(regionCode)
    if (!entry) {
      const hasBuilding = buildingRegionSet.has(regionCode)
      const baseColor = hasBuilding ? '#efe7d4' : getProvinceTone(regionCode)
      const topMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.86,
        metalness: 0.04,
        emissive: hasBuilding ? '#4f3a22' : '#000000',
        emissiveIntensity: hasBuilding ? 0.14 : 0
      })
      const sideMat = new THREE.MeshStandardMaterial({
        color: '#a3865b',
        roughness: 0.72,
        metalness: 0.18
      })
      allMaterials.add(topMat)
      allMaterials.add(sideMat)
      entry = {
        name: regionName,
        baseColor,
        hasBuilding,
        meshes: [],
        topMat,
        sideMat
      }
      provinceRegistry.set(regionCode, entry)
    }

    for (const poly of polys) {
      const shape = buildShapeFromRings(poly, project)
      if (!shape) continue

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: EXTRUDE_DEPTH,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.045,
        bevelThickness: 0.04,
        curveSegments: 1
      })
      extrudeGeo.rotateX(-Math.PI / 2)
      extrudeGeo.computeVertexNormals()
      allGeometries.add(extrudeGeo)

      const mesh = new THREE.Mesh(extrudeGeo, [entry.topMat, entry.sideMat])
      mesh.position.y = 0
      mesh.castShadow = true
      mesh.receiveShadow = true
      mesh.userData = { regionCode, regionName }

      chinaGroup.add(mesh)
      entry.meshes.push(mesh)
      provinceMeshes.push(mesh)

      for (const ring of poly) {
        const lineGeo = createBorderLineGeometry(ring, project, EXTRUDE_DEPTH + 0.03)
        allGeometries.add(lineGeo)
        const border = new THREE.LineSegments(lineGeo, borderMaterial)
        border.renderOrder = 3
        chinaGroup.add(border)
      }
    }
  }

  // 5. 古建筑朱砂鎏金光柱地标 + 动态扩散波纹
  const markerEntries = []
  const markerPickables = []
  const hoverTargets = []

  for (const building of buildings) {
    if (!Array.isArray(building.coordinate) || building.coordinate.length < 2) continue
    const pos = project(building.coordinate[0], building.coordinate[1])
    const baseY = EXTRUDE_DEPTH + 0.06
    const beamHeight = 2.6

    const group = new THREE.Group()
    group.position.set(pos.x, baseY, pos.z)

    // 底座金环
    const baseRingGeo = new THREE.RingGeometry(0.28, 0.44, 36)
    baseRingGeo.rotateX(-Math.PI / 2)
    allGeometries.add(baseRingGeo)
    const baseRingMat = new THREE.MeshBasicMaterial({
      color: '#e6c380',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    })
    allMaterials.add(baseRingMat)
    const baseRing = new THREE.Mesh(baseRingGeo, baseRingMat)
    baseRing.position.y = 0.03
    group.add(baseRing)

    // 动态向外扩散的朱砂波纹环
    const rippleGeo = new THREE.RingGeometry(0.42, 0.56, 36)
    rippleGeo.rotateX(-Math.PI / 2)
    allGeometries.add(rippleGeo)
    const rippleMat = new THREE.MeshBasicMaterial({
      color: '#d95338',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    })
    allMaterials.add(rippleMat)
    const ripple = new THREE.Mesh(rippleGeo, rippleMat)
    ripple.position.y = 0.05
    ripple.userData = { building }
    group.add(ripple)

    // 柔和半透明鎏金光柱
    const beamGeo = new THREE.CylinderGeometry(0.05, 0.16, beamHeight, 14, 1, true)
    allGeometries.add(beamGeo)
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#e5b869',
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false
    })
    allMaterials.add(beamMat)
    const beam = new THREE.Mesh(beamGeo, beamMat)
    beam.position.y = beamHeight / 2
    group.add(beam)

    // 顶部朱砂鎏金宝珠（八面体灯笼感）
    const crystalGeo = new THREE.OctahedronGeometry(0.38, 0)
    allGeometries.add(crystalGeo)
    const crystalMat = new THREE.MeshStandardMaterial({
      color: '#d8412b',
      emissive: '#b82d1a',
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.35
    })
    allMaterials.add(crystalMat)
    const crystal = new THREE.Mesh(crystalGeo, crystalMat)
    crystal.position.y = beamHeight + 0.32
    crystal.castShadow = true
    crystal.userData = { building }
    group.add(crystal)

    // 透明碰撞热区
    const hitGeo = new THREE.SphereGeometry(0.95, 10, 8)
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false
    })
    allGeometries.add(hitGeo)
    allMaterials.add(hitMat)
    const hit = new THREE.Mesh(hitGeo, hitMat)
    hit.position.y = beamHeight * 0.75
    hit.userData = { building }
    group.add(hit)

    scene.add(group)
    markerPickables.push(hit)
    hoverTargets.push(crystal, hit, ripple)

    markerEntries.push({
      id: building.id,
      building,
      position: pos,
      baseY,
      beamHeight,
      crystal,
      ripple,
      phaseOffset: markerEntries.length * 1.1
    })
  }

  // 6. 串联各地古建筑的鎏金文化脉络弧线（以第一座核心建筑为枢纽）
  if (markerEntries.length >= 2) {
    const hub = markerEntries[0]
    const arcMat = new THREE.LineBasicMaterial({
      color: '#e3be7a',
      transparent: true,
      opacity: 0.28
    })
    allMaterials.add(arcMat)

    for (let i = 1; i < markerEntries.length; i++) {
      const target = markerEntries[i]
      const start = new THREE.Vector3(hub.position.x, hub.baseY + 0.4, hub.position.z)
      const end = new THREE.Vector3(target.position.x, target.baseY + 0.4, target.position.z)
      const mid = start.clone().lerp(end, 0.5)
      const dist = start.distanceTo(end)
      mid.y += Math.min(Math.max(dist * 0.26, 2.2), 6.2)

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
      const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36))
      allGeometries.add(arcGeo)
      scene.add(new THREE.Line(arcGeo, arcMat))
    }
  }

  // 7. 标点屏幕坐标投影推送
  function computeMarkerScreenPositions() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return []

    return markerEntries.map((entry) => {
      const world = entry.position.clone()
      world.y = entry.baseY + entry.beamHeight + 0.95
      world.project(camera)
      return {
        id: entry.id,
        building: entry.building,
        x: ((world.x + 1) * width) / 2,
        y: ((1 - world.y) * height) / 2,
        visible:
          world.z > -1 &&
          world.z < 1 &&
          Math.abs(world.x) < 1.06 &&
          Math.abs(world.y) < 1.06
      }
    })
  }

  function emitMarkerPositions() {
    if (typeof options.onMarkersUpdate === 'function') {
      options.onMarkersUpdate(computeMarkerScreenPositions())
    }
  }

  // 8. 交互拾取（点击建筑直达详情；点击省份高亮展示）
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
    const hovered = raycaster.intersectObjects(hoverTargets, false).length > 0
    canvas.style.cursor = hovered ? 'pointer' : 'grab'
  }

  canvas.addEventListener('pointerdown', handlePointerDown)
  canvas.addEventListener('pointerup', handlePointerUp)
  canvas.addEventListener('pointermove', handlePointerMove)
  controls.addEventListener('change', emitMarkerPositions)

  const handleResize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    emitMarkerPositions()
  }

  const resizeObserver = new ResizeObserver(handleResize)
  resizeObserver.observe(canvas)

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting)
  })
  intersectionObserver.observe(canvas)

  function setRegion(regionCode) {
    for (const [code, entry] of provinceRegistry) {
      const active = Boolean(regionCode) && code === regionCode
      entry.topMat.color.set(active ? '#c86849' : entry.baseColor)
      entry.topMat.emissive.set(
        active ? '#5e1e10' : entry.hasBuilding ? '#4f3a22' : '#000000'
      )
      entry.topMat.emissiveIntensity = active ? 0.32 : entry.hasBuilding ? 0.14 : 0
      entry.sideMat.color.set(active ? '#d8b272' : '#a3865b')
    }
  }

  setPose(defaultPose.position, defaultPose.target)
  handleResize()

  // 9. 动画循环（宝珠缓转 + 波纹扩散 + 初始电影感微幅呼吸巡航）
  const startTime = performance.now()

  function animate(now) {
    if (disposed) return
    frameId = requestAnimationFrame(animate)
    if (!visible || document.hidden) return

    const elapsed = (now - startTime) * 0.001

    if (autoDrift && !userInteracted) {
      camera.position.x = Math.sin(elapsed * 0.15) * 4.5
      camera.position.z = 29 + Math.cos(elapsed * 0.15) * 1.2
      camera.lookAt(controls.target)
      emitMarkerPositions()
    } else {
      controls.update()
    }

    for (const entry of markerEntries) {
      // 宝珠缓慢自转
      entry.crystal.rotation.y = elapsed * 0.9 + entry.phaseOffset
      // 波纹循环向外扩散并淡出
      const t = (elapsed * 0.55 + entry.phaseOffset * 0.23) % 1
      entry.ripple.scale.setScalar(1 + t * 2.1)
      entry.ripple.material.opacity = (1 - t) * 0.78
    }

    renderer.render(scene, camera)
  }

  frameId = requestAnimationFrame(animate)

  return {
    setPerspective(mode) {
      userInteracted = true
      if (mode === 'top') {
        setPose([0, 52, 3.2], [0, 0, 1])
      } else {
        setPose(defaultPose.position, defaultPose.target)
      }
    },
    resetView() {
      setRegion('')
      userInteracted = false
      setPose(defaultPose.position, defaultPose.target)
    },
    setAutoDrift(enabled) {
      autoDrift = enabled
      if (enabled) userInteracted = false
    },
    setRegion,
    dispose() {
      disposed = true
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      controls.removeEventListener('change', emitMarkerPositions)
      controls.dispose()
      canvas.removeEventListener('pointerdown', handlePointerDown)
      canvas.removeEventListener('pointerup', handlePointerUp)
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.style.cursor = ''
      for (const geo of allGeometries) geo.dispose()
      for (const mat of allMaterials) mat.dispose()
      renderer.dispose()
    }
  }
}
