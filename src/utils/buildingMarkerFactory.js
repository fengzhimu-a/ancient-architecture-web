import * as THREE from 'three'

/**
 * 依据建筑 id 或 category 推断专属标志形制
 * 返回值：'palace' | 'pagoda' | 'bridge' | 'garden' | 'tower' | 'potala'
 */
export function resolveBuildingIconType(building) {
  if (!building) return 'tower'
  if (building.iconType) return building.iconType

  const idMap = {
    taihedian: 'palace',
    'yingxian-muta': 'pagoda',
    zhaozhouqiao: 'bridge',
    zhuozhengyuan: 'garden',
    yueyanglou: 'tower',
    budalagong: 'potala'
  }
  if (idMap[building.id]) return idMap[building.id]

  const category = String(building.category || '')
  if (category.includes('宫殿')) return 'palace'
  if (category.includes('桥')) return 'bridge'
  if (category.includes('园林')) return 'garden'
  if (category.includes('塔') || category.includes('楼') || category.includes('宗教')) {
    return 'pagoda'
  }
  return 'tower'
}

/**
 * 创建共享的博物馆微缩模型材质库（统一注册到 allMaterials 便于销毁释放）
 */
export function createMiniaturePalette(allMaterials) {
  const register = (mat) => {
    allMaterials.add(mat)
    return mat
  }

  return {
    plinthDark: register(
      new THREE.MeshStandardMaterial({
        color: '#223139',
        roughness: 0.62,
        metalness: 0.28
      })
    ),
    plinthRim: register(
      new THREE.MeshStandardMaterial({
        color: '#dfc07c',
        emissive: '#6e5018',
        emissiveIntensity: 0.24,
        roughness: 0.28,
        metalness: 0.65
      })
    ),
    jadeStone: register(
      new THREE.MeshStandardMaterial({
        color: '#f0e8d7',
        roughness: 0.65,
        metalness: 0.06
      })
    ),
    bronzeStone: register(
      new THREE.MeshStandardMaterial({
        color: '#a88c60',
        roughness: 0.64,
        metalness: 0.22
      })
    ),
    darkWood: register(
      new THREE.MeshStandardMaterial({
        color: '#5c3623',
        roughness: 0.68,
        metalness: 0.1
      })
    ),
    crimsonWall: register(
      new THREE.MeshStandardMaterial({
        color: '#a83022',
        emissive: '#4d130b',
        emissiveIntensity: 0.26,
        roughness: 0.52,
        metalness: 0.1
      })
    ),
    roofGold: register(
      new THREE.MeshStandardMaterial({
        color: '#eec770',
        emissive: '#785414',
        emissiveIntensity: 0.28,
        roughness: 0.24,
        metalness: 0.56
      })
    ),
    roofTile: register(
      new THREE.MeshStandardMaterial({
        color: '#3c5259',
        emissive: '#17292e',
        emissiveIntensity: 0.22,
        roughness: 0.44,
        metalness: 0.28
      })
    ),
    finialGold: register(
      new THREE.MeshStandardMaterial({
        color: '#fde5a5',
        emissive: '#a67b26',
        emissiveIntensity: 0.42,
        roughness: 0.16,
        metalness: 0.72
      })
    ),
    waterJade: register(
      new THREE.MeshStandardMaterial({
        color: '#3c8388',
        emissive: '#17484c',
        emissiveIntensity: 0.36,
        roughness: 0.18,
        metalness: 0.3,
        transparent: true,
        opacity: 0.92
      })
    ),
    mountainRock: register(
      new THREE.MeshStandardMaterial({
        color: '#6e6050',
        roughness: 0.86,
        metalness: 0.06
      })
    )
  }
}

/** 生成带微微反翘曲线的东方屋顶旋转体（适用于八角塔檐、亭顶、岳阳楼盔顶） */
function createCurvedRoofLathe(profilePoints, radialSegments = 8) {
  const vecs = profilePoints.map(([r, y]) => new THREE.Vector2(r, y))
  const geo = new THREE.LatheGeometry(vecs, radialSegments)
  geo.computeVertexNormals()
  return geo
}

/**
 * 为指定建筑构建专属博物馆级 3D 微缩特色模型
 * 返回 { model: THREE.Group, glowMat: THREE.MeshStandardMaterial, labelOffsetY: number }
 */
export function buildBuildingMiniature(building, palette, allGeometries, allMaterials) {
  const type = resolveBuildingIconType(building)
  const model = new THREE.Group()

  // 每个建筑独享暖光点亮材质，悬停时可单独提亮
  const glowMat = new THREE.MeshStandardMaterial({
    color: '#ffecb8',
    emissive: '#f5be4f',
    emissiveIntensity: 0.72,
    roughness: 0.28,
    metalness: 0.08
  })
  allMaterials.add(glowMat)

  const addMesh = (geometry, material, pos = [0, 0, 0], rot = [0, 0, 0]) => {
    allGeometries.add(geometry)
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(...pos)
    mesh.rotation.set(...rot)
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.userData = { building }
    model.add(mesh)
    return mesh
  }

  // 所有地标共享一枚精致的「松烟黛青 + 鎏金圈」玉璧微缩展台，与浅玉地图拉开立体层次
  addMesh(new THREE.CylinderGeometry(0.92, 1.0, 0.09, 36), palette.plinthDark, [0, 0.045, 0])
  addMesh(new THREE.TorusGeometry(0.93, 0.032, 10, 40), palette.plinthRim, [0, 0.09, 0], [Math.PI / 2, 0, 0])

  const baseTop = 0.09

  if (type === 'palace') {
    // ===== 太和殿：三层汉白玉须弥座 + 丹陛御路 + 朱墙金窗 + 反翘重檐庑殿顶 =====
    addMesh(new THREE.BoxGeometry(1.42, 0.1, 0.92), palette.jadeStone, [0, baseTop + 0.05, 0])
    addMesh(new THREE.BoxGeometry(1.26, 0.09, 0.78), palette.jadeStone, [0, baseTop + 0.145, 0])
    addMesh(new THREE.BoxGeometry(1.12, 0.08, 0.66), palette.jadeStone, [0, baseTop + 0.23, 0])
    // 中央三阶御路丹陛
    addMesh(new THREE.BoxGeometry(0.28, 0.22, 0.26), palette.jadeStone, [0, baseTop + 0.11, 0.44])
    addMesh(new THREE.BoxGeometry(0.12, 0.23, 0.28), palette.plinthRim, [0, baseTop + 0.115, 0.44])

    // 朱红殿身 + 暖金隔扇门窗带
    addMesh(new THREE.BoxGeometry(0.98, 0.27, 0.5), palette.crimsonWall, [0, baseTop + 0.4, 0])
    addMesh(new THREE.BoxGeometry(0.86, 0.16, 0.53), glowMat, [0, baseTop + 0.39, 0])

    // 下檐反翘阔屋面
    const lowerEave = createCurvedRoofLathe(
      [
        [0.86, 0.03],
        [0.76, 0.0],
        [0.62, 0.08],
        [0.5, 0.18]
      ],
      4
    )
    lowerEave.rotateY(Math.PI / 4)
    lowerEave.scale(1.26, 1, 0.78)
    addMesh(lowerEave, palette.roofGold, [0, baseTop + 0.53, 0])

    // 上层庑殿曲坡屋顶
    const upperRoof = createCurvedRoofLathe(
      [
        [0.68, 0.03],
        [0.56, 0.0],
        [0.36, 0.11],
        [0.2, 0.25]
      ],
      4
    )
    upperRoof.rotateY(Math.PI / 4)
    upperRoof.scale(1.36, 1, 0.72)
    addMesh(upperRoof, palette.roofGold, [0, baseTop + 0.72, 0])

    // 鎏金正脊与两端高耸鸱吻
    addMesh(new THREE.BoxGeometry(0.58, 0.06, 0.07), palette.finialGold, [0, baseTop + 0.98, 0])
    addMesh(new THREE.BoxGeometry(0.065, 0.14, 0.08), palette.finialGold, [-0.29, baseTop + 1.03, 0])
    addMesh(new THREE.BoxGeometry(0.065, 0.14, 0.08), palette.finialGold, [0.29, baseTop + 1.03, 0])
    return { model, glowMat, labelOffsetY: 1.5 }
  }

  if (type === 'pagoda') {
    // ===== 应县木塔：八角须弥基台 + 五层收分八角反翘飞檐 + 莲座刹尖 =====
    addMesh(new THREE.CylinderGeometry(0.62, 0.72, 0.15, 8), palette.jadeStone, [0, baseTop + 0.075, 0])

    const tiers = [
      { rBody: 0.4, rRoof: 0.65, hBody: 0.21, y: baseTop + 0.25 },
      { rBody: 0.34, rRoof: 0.57, hBody: 0.19, y: baseTop + 0.53 },
      { rBody: 0.29, rRoof: 0.5, hBody: 0.18, y: baseTop + 0.79 },
      { rBody: 0.24, rRoof: 0.43, hBody: 0.16, y: baseTop + 1.04 },
      { rBody: 0.19, rRoof: 0.36, hBody: 0.15, y: baseTop + 1.27 }
    ]

    for (const tier of tiers) {
      addMesh(
        new THREE.CylinderGeometry(tier.rBody, tier.rBody * 1.04, tier.hBody, 8),
        palette.crimsonWall,
        [0, tier.y, 0]
      )
      addMesh(
        new THREE.CylinderGeometry(tier.rBody * 0.86, tier.rBody * 0.86, tier.hBody * 0.52, 8),
        glowMat,
        [0, tier.y, 0]
      )
      // 每层采用反翘曲线八角塔檐
      const curvedEave = createCurvedRoofLathe(
        [
          [tier.rRoof, 0.025],
          [tier.rRoof * 0.88, 0.0],
          [tier.rRoof * 0.52, 0.08],
          [tier.rBody * 0.88, 0.17]
        ],
        8
      )
      addMesh(curvedEave, palette.roofGold, [0, tier.y + tier.hBody * 0.44, 0])
    }

    // 塔顶鎏金相轮与刹尖
    addMesh(new THREE.SphereGeometry(0.08, 10, 8), palette.finialGold, [0, baseTop + 1.54, 0])
    addMesh(new THREE.ConeGeometry(0.055, 0.38, 8), palette.finialGold, [0, baseTop + 1.75, 0])
    return { model, glowMat, labelOffsetY: 2.22 }
  }

  if (type === 'bridge') {
    // ===== 赵州桥：翡翠洨河圆盘 + 坦弧敞肩四孔石拱 + 鎏金雕栏 =====
    addMesh(new THREE.CylinderGeometry(0.84, 0.84, 0.04, 32), palette.waterJade, [0, baseTop + 0.02, 0])
    addMesh(new THREE.BoxGeometry(0.26, 0.24, 0.54), palette.bronzeStone, [-0.66, baseTop + 0.14, 0])
    addMesh(new THREE.BoxGeometry(0.26, 0.24, 0.54), palette.bronzeStone, [0.66, baseTop + 0.14, 0])

    const bridgeShape = new THREE.Shape()
    bridgeShape.moveTo(-0.74, 0.06)
    bridgeShape.lineTo(-0.74, 0.4)
    bridgeShape.quadraticCurveTo(0, 0.68, 0.74, 0.4)
    bridgeShape.lineTo(0.74, 0.06)
    bridgeShape.lineTo(0.54, 0.06)
    bridgeShape.quadraticCurveTo(0, 0.52, -0.54, 0.06)
    bridgeShape.closePath()

    const spandrelHoles = [
      { cx: -0.5, cy: 0.32, r: 0.082 },
      { cx: -0.32, cy: 0.41, r: 0.066 },
      { cx: 0.32, cy: 0.41, r: 0.066 },
      { cx: 0.5, cy: 0.32, r: 0.082 }
    ]
    for (const h of spandrelHoles) {
      const hole = new THREE.Path()
      hole.absarc(h.cx, h.cy, h.r, 0, Math.PI * 2, true)
      bridgeShape.holes.push(hole)
    }

    const archGeo = new THREE.ExtrudeGeometry(bridgeShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.015,
      bevelThickness: 0.015
    })
    archGeo.translate(0, baseTop, -0.21)
    addMesh(archGeo, palette.jadeStone, [0, 0, 0])

    const railCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.72, baseTop + 0.47, 0),
      new THREE.Vector3(0, baseTop + 0.75, 0),
      new THREE.Vector3(0.72, baseTop + 0.47, 0)
    )
    addMesh(new THREE.TubeGeometry(railCurve, 22, 0.028, 8, false), palette.roofGold, [0, 0, 0.2])
    addMesh(new THREE.TubeGeometry(railCurve, 22, 0.028, 8, false), palette.roofGold, [0, 0, -0.2])
    addMesh(new THREE.SphereGeometry(0.075, 12, 10), glowMat, [0, baseTop + 0.78, 0])
    return { model, glowMat, labelOffsetY: 1.32 }
  }

  if (type === 'garden') {
    // ===== 拙政园：玉池清波 + 翘檐六角黛瓦水榭 + 朱红小飞虹廊桥 + 太湖奇石 =====
    addMesh(new THREE.CylinderGeometry(0.84, 0.84, 0.05, 36), palette.waterJade, [0, baseTop + 0.025, 0])

    // 偏心水榭（江南不对称诗画构图）
    addMesh(new THREE.CylinderGeometry(0.32, 0.36, 0.1, 6), palette.jadeStone, [-0.2, baseTop + 0.09, -0.1])
    addMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 6), glowMat, [-0.2, baseTop + 0.27, -0.1])

    const pavilionRoof = createCurvedRoofLathe(
      [
        [0.48, 0.04],
        [0.39, 0.0],
        [0.2, 0.12],
        [0.04, 0.27]
      ],
      6
    )
    addMesh(pavilionRoof, palette.roofTile, [-0.2, baseTop + 0.39, -0.1])
    addMesh(new THREE.SphereGeometry(0.055, 8, 8), palette.finialGold, [-0.2, baseTop + 0.68, -0.1])

    // 朱红廊桥「小飞虹」
    const bridgeCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.02, baseTop + 0.12, 0.1),
      new THREE.Vector3(0.3, baseTop + 0.3, 0.2),
      new THREE.Vector3(0.58, baseTop + 0.1, 0.22)
    )
    addMesh(new THREE.TubeGeometry(bridgeCurve, 16, 0.068, 8, false), palette.crimsonWall)

    // 太湖石假山与苍翠剪影
    addMesh(new THREE.DodecahedronGeometry(0.18, 0), palette.bronzeStone, [0.34, baseTop + 0.18, -0.28])
    addMesh(new THREE.ConeGeometry(0.16, 0.36, 8), palette.waterJade, [0.46, baseTop + 0.3, -0.15])
    return { model, glowMat, labelOffsetY: 1.32 }
  }

  if (type === 'potala') {
    // ===== 布达拉宫：玛布日红山岩基 + 梯形收分白宫群 + 巍峨红宫 + 双鎏金歇山顶 =====
    addMesh(new THREE.CylinderGeometry(0.68, 0.86, 0.2, 6), palette.mountainRock, [0, baseTop + 0.1, 0])

    // 梯形收分白宫群（用 4 棱锥台营造真实藏式梯形收分墙！）
    const makeTaperedBlock = (wTop, wBot, h, dScale = 0.56) => {
      const g = new THREE.CylinderGeometry(wTop, wBot, h, 4)
      g.rotateY(Math.PI / 4)
      g.scale(1.2, 1, dScale)
      return g
    }

    addMesh(makeTaperedBlock(0.76, 0.86, 0.28, 0.52), palette.jadeStone, [0, baseTop + 0.32, 0.05])
    addMesh(makeTaperedBlock(0.3, 0.36, 0.38, 0.8), palette.jadeStone, [-0.42, baseTop + 0.54, -0.02])
    addMesh(makeTaperedBlock(0.28, 0.34, 0.34, 0.8), palette.jadeStone, [0.42, baseTop + 0.52, -0.02])

    // 居中收分红宫 + 暖金窗带
    addMesh(makeTaperedBlock(0.38, 0.44, 0.56, 0.78), palette.crimsonWall, [0, baseTop + 0.72, -0.04])
    addMesh(new THREE.BoxGeometry(0.62, 0.09, 0.52), glowMat, [0, baseTop + 0.82, -0.04])

    // 双座汉式鎏金歇山金顶
    const goldTop1 = createCurvedRoofLathe(
      [
        [0.3, 0.02],
        [0.24, 0.0],
        [0.12, 0.09],
        [0.05, 0.17]
      ],
      4
    )
    goldTop1.rotateY(Math.PI / 4)
    goldTop1.scale(1.3, 1, 0.82)
    addMesh(goldTop1, palette.roofGold, [-0.14, baseTop + 1.0, -0.04])

    const goldTop2 = createCurvedRoofLathe(
      [
        [0.24, 0.02],
        [0.19, 0.0],
        [0.1, 0.08],
        [0.04, 0.15]
      ],
      4
    )
    goldTop2.rotateY(Math.PI / 4)
    goldTop2.scale(1.2, 1, 0.82)
    addMesh(goldTop2, palette.roofGold, [0.16, baseTop + 0.99, -0.04])

    addMesh(new THREE.SphereGeometry(0.05, 8, 8), palette.finialGold, [-0.14, baseTop + 1.2, -0.04])
    addMesh(new THREE.SphereGeometry(0.045, 8, 8), palette.finialGold, [0.16, baseTop + 1.17, -0.04])
    return { model, glowMat, labelOffsetY: 1.66 }
  }

  // ===== 岳阳楼（tower）：朱红古城台 + 门洞 + 双层飞檐 + 真实弧曲如意「盔顶」 =====
  addMesh(new THREE.BoxGeometry(1.12, 0.28, 0.72), palette.crimsonWall, [0, baseTop + 0.14, 0])
  addMesh(new THREE.BoxGeometry(1.16, 0.06, 0.76), palette.jadeStone, [0, baseTop + 0.3, 0])
  addMesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.76, 12, 1, false, 0, Math.PI),
    palette.darkWood,
    [0, baseTop + 0.08, 0],
    [0, Math.PI / 2, Math.PI / 2]
  )

  addMesh(new THREE.BoxGeometry(0.66, 0.22, 0.5), palette.darkWood, [0, baseTop + 0.44, 0])
  addMesh(new THREE.BoxGeometry(0.58, 0.13, 0.53), glowMat, [0, baseTop + 0.44, 0])
  const eave1 = createCurvedRoofLathe(
    [
      [0.64, 0.025],
      [0.54, 0.0],
      [0.38, 0.12]
    ],
    4
  )
  eave1.rotateY(Math.PI / 4)
  eave1.scale(1.18, 1, 0.92)
  addMesh(eave1, palette.roofGold, [0, baseTop + 0.55, 0])

  addMesh(new THREE.BoxGeometry(0.52, 0.2, 0.4), palette.darkWood, [0, baseTop + 0.74, 0])
  addMesh(new THREE.BoxGeometry(0.45, 0.12, 0.43), glowMat, [0, baseTop + 0.74, 0])
  const eave2 = createCurvedRoofLathe(
    [
      [0.54, 0.025],
      [0.44, 0.0],
      [0.3, 0.12]
    ],
    4
  )
  eave2.rotateY(Math.PI / 4)
  eave2.scale(1.18, 1, 0.92)
  addMesh(eave2, palette.roofGold, [0, baseTop + 0.84, 0])

  // 岳阳楼独步天下的「外凸再反翘」四坡弧曲盔顶
  const helmetRoof = createCurvedRoofLathe(
    [
      [0.46, 0.04],
      [0.38, 0.0],
      [0.33, 0.12],
      [0.24, 0.24],
      [0.11, 0.32],
      [0.02, 0.36]
    ],
    4
  )
  helmetRoof.rotateY(Math.PI / 4)
  helmetRoof.scale(1.12, 1, 0.94)
  addMesh(helmetRoof, palette.roofGold, [0, baseTop + 0.96, 0])
  addMesh(new THREE.ConeGeometry(0.055, 0.22, 6), palette.finialGold, [0, baseTop + 1.4, 0])
  return { model, glowMat, labelOffsetY: 1.8 }
}
