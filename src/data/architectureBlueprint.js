/**
 * 「营造图谱 · 识构知礼」交互式白描解剖与五式屋顶谱系数据
 * 与首页实景轮播形成“摄影 + 沙盘 + 白描图谱 + 实时数据”的视觉层次区分
 */

export const anatomyLayers = [
  {
    id: 'roof',
    code: '01',
    name: '举折屋面与脊兽',
    treatiseTerm: '《营造法式》· 举折之制',
    elevation: '+35.0 m',
    tagline: '如鸟斯革，如翚斯飞的曲率智慧',
    summary:
      '中国古建筑屋顶并非僵直斜面，而是遵循“举折 / 举架”法则由上而下逐层缓弯：顶部陡峭利于雨水加速排泄，檐口平缓舒展以便阳光深入室内，同时令庞大屋顶呈现轻盈腾跃之姿。',
    mechanics: [
      { label: '排水防渗', value: '上陡下缓抛物曲线，将雨水抛离木柱与墙基' },
      { label: '礼制标识', value: '正脊鸱吻镇脊防漏，垂脊脊兽数量严分建筑等级' }
    ],
    relatedBuildings: [
      { id: 'taihedian', name: '太和殿', note: '重檐庑殿 · 十兽孤例' },
      { id: 'yueyanglou', name: '岳阳楼', note: '四坡如意斗拱盔顶' }
    ]
  },
  {
    id: 'dougong',
    code: '02',
    name: '斗拱铺作层',
    treatiseTerm: '《营造法式》· 铺作与材分',
    elevation: '+22.4 m',
    tagline: '不用一颗铁钉的弹性抗震枢纽',
    summary:
      '斗拱位于柱头与屋檐之间，由方形垫木“斗”与弓形横木“拱”层层咬合叠加而成。它像一副巨大的木质弹簧，将深远出檐的沉重荷载逐级汇入下方立柱，并在地震来袭时借榫卯微动耗散冲击力。',
    mechanics: [
      { label: '悬挑承重', value: '逐层向外挑出，实现宽阔深檐遮风挡雨' },
      { label: '柔性抗震', value: '半刚性榫卯节点在强震中以柔克刚、裂而不倒' }
    ],
    relatedBuildings: [
      { id: 'yingxian-muta', name: '应县木塔', note: '54 种辽代斗拱博物馆' },
      { id: 'taihedian', name: '太和殿', note: '明清规整密排官式斗拱' }
    ]
  },
  {
    id: 'columns',
    code: '03',
    name: '抬梁柱网与隔扇',
    treatiseTerm: '《营造法式》· 大木作梁柱',
    elevation: '+13.8 m',
    tagline: '墙倒屋不塌的框架骨骼体系',
    summary:
      '不同于西方石砌承重墙体系，中国传统大木作由立柱、横梁与枋木组成独立承重骨架，四周砖墙与花格隔扇仅起围护分隔作用。因此既有“墙倒屋不塌”的韧性，也能随气候自由开设大面积通透门窗。',
    mechanics: [
      { label: '柱网模数', value: '以“开间”与“进深”为基本模数，空间灵活可扩' },
      { label: '侧脚生起', value: '外柱微向内倾、角柱略高，增强框架向心稳定性' }
    ],
    relatedBuildings: [
      { id: 'yueyanglou', name: '岳阳楼', note: '四根楠木金柱直通三层' },
      { id: 'zhuozhengyuan', name: '拙政园', note: '空透隔扇与花窗借景' }
    ]
  },
  {
    id: 'base',
    code: '04',
    name: '须弥座台基',
    treatiseTerm: '《营造法式》· 石作须弥座',
    elevation: '+8.1 m',
    tagline: '防潮托举、奠定礼序的磐石基座',
    summary:
      '台基高出地面数尺至数丈，既能隔绝地表湿气、保护上方珍贵木柱免受腐朽，又以层叠汉白玉栏板、雕龙望柱与御路丹陛抬升建筑体量，营造仰之弥高的庄严气度。',
    mechanics: [
      { label: '防潮排水', value: '台面微坡配合石雕螭首暗槽，暴雨迅速散水' },
      { label: '层台礼制', value: '三层须弥座专用于帝王殿宇与皇家坛庙' }
    ],
    relatedBuildings: [
      { id: 'taihedian', name: '太和殿', note: '三层须弥座 · 1142 尊螭首' },
      { id: 'budalagong', name: '布达拉宫', note: '依山叠砌收分花岗岩基墙' }
    ]
  }
]

export const roofRanks = [
  {
    id: 'wudian',
    name: '重檐庑殿顶',
    rankLabel: '一品 · 至高礼制',
    rankLevel: 5,
    ridgeSpec: '五脊四坡 · 重檐',
    trait: '四面斜坡相交成一条正脊与四条垂脊，体量最雄浑庄重，明清仅限皇家最高等级大殿与孔庙大成殿使用。',
    exampleBuildingId: 'taihedian',
    exampleName: '太和殿'
  },
  {
    id: 'xieshan',
    name: '重檐歇山顶',
    rankLabel: '二品 · 仪典宏制',
    rankLevel: 4,
    ridgeSpec: '九脊两山 · 重檐',
    trait: '集庑殿四坡与两翼三角形山花于一身，兼具庄严与秀逸之态，广泛用于宫门、城楼、佛殿与藏汉金顶。',
    exampleBuildingId: 'budalagong',
    exampleName: '布达拉宫金顶'
  },
  {
    id: 'kuiding',
    name: '如意斗拱盔顶',
    rankLabel: '孤例 · 名楼绝唱',
    rankLevel: 4,
    ridgeSpec: '四坡弧曲 · 似古将盔',
    trait: '屋脊自宝顶向四角柔和外凸再凌空起翘，轮廓宛若古代将军头盔，在现存大型古代楼阁中仅岳阳楼一例。',
    exampleBuildingId: 'yueyanglou',
    exampleName: '岳阳楼'
  },
  {
    id: 'zuanjian',
    name: '八角攒尖顶',
    rankLabel: '亭塔 · 凌空收束',
    rankLevel: 3,
    ridgeSpec: '无正脊 · 众脊汇顶',
    trait: '所有屋坡向中心一点收拢并冠以金属或琉璃宝顶，无水平正脊，令楼阁佛塔与园林亭榭具有强烈向天挺拔感。',
    exampleBuildingId: 'yingxian-muta',
    exampleName: '应县木塔'
  },
  {
    id: 'juanpeng',
    name: '卷棚与歇山园顶',
    rankLabel: '清雅 · 江南栖居',
    rankLevel: 2,
    ridgeSpec: '脊线圆润 · 黛瓦轻檐',
    trait: '江南园林厅堂常以圆弧柔和的卷棚顶或轻盈起翘的歇山小青瓦屋面呼应曲水花木，消解威严、增添书卷逸趣。',
    exampleBuildingId: 'zhuozhengyuan',
    exampleName: '拙政园'
  }
]
