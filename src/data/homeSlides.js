/**
 * 主页首屏大图轮播数据（已全部配置本地高清实景摄影，位于 public/images/）
 */
export const heroSlides = [
  {
    id: 'hero-taihedian',
    buildingId: 'taihedian',
    eyebrow: '皇家礼制 · 北京中轴线',
    title: '太和殿',
    subtitle: '重檐庑殿凌云起，十兽飞檐定乾坤',
    description:
      '矗立在三层汉白玉须弥座之上，以东方木构建筑的最高礼制，凝聚六百年紫禁城的秩序与威仪。',
    image: '/images/taihedian.jpg',
    gradient: 'linear-gradient(125deg, #5d1814 0%, #8c2d19 48%, #261d19 100%)'
  },
  {
    id: 'hero-yingxian',
    buildingId: 'yingxian-muta',
    eyebrow: '纯木奇迹 · 辽代遗珍',
    title: '应县木塔',
    subtitle: '无钉千年屹立，五十四式斗拱如莲绽放',
    description:
      '全塔以红松榫卯咬合筑就，历经近千年风雨与强震依然挺拔，被梁思成盛赞为“斗拱博物馆”。',
    image: '/images/yingxian-muta.jpg',
    gradient: 'linear-gradient(125deg, #4b311c 0%, #7a502d 48%, #221c18 100%)'
  },
  {
    id: 'hero-budalagong',
    buildingId: 'budalagong',
    eyebrow: '雪域圣殿 · 藏汉合璧',
    title: '布达拉宫',
    subtitle: '红白宫群依山叠，鎏金飞檐映雪穹',
    description:
      '屹立于海拔三千七百米的红山之巅，厚重石砌碉楼与汉式金顶交相辉映，铸就高原营造史诗。',
    image: '/images/budalagong.jpg',
    gradient: 'linear-gradient(125deg, #6b221a 0%, #9b482c 48%, #262328 100%)'
  },
  {
    id: 'hero-zhuozhengyuan',
    buildingId: 'zhuozhengyuan',
    eyebrow: '江南雅韵 · 苏州园林',
    title: '拙政园',
    subtitle: '移步换景皆诗画，一池荷风借远塔',
    description:
      '水木清华、廊桥掩映，以“虽由人作，宛自天开”的造园哲思，凝练文人雅士心中的理想山水。',
    image: '/images/zhuozhengyuan.jpg',
    gradient: 'linear-gradient(125deg, #273e2d 0%, #486049 50%, #1f2421 100%)'
  },
  {
    id: 'hero-zhaozhouqiao',
    buildingId: 'zhaozhouqiao',
    eyebrow: '隋代先声 · 石拱鼻祖',
    title: '赵州桥',
    subtitle: '敞肩坦弧卧碧波，早于欧洲逾千年',
    description:
      '隋代匠师李春以大拱套小拱的独创结构，成就世界桥梁史上保存最完整的单孔坦弧敞肩石拱桥。',
    image: '/images/zhaozhouqiao.jpg',
    gradient: 'linear-gradient(125deg, #274442 0%, #3d5a58 50%, #1d2626 100%)'
  }
]

/**
 * 主页底部：左右箭头全景图文联动轮播数据（同步使用高清实景照片）
 */
export const storySlides = [
  {
    id: 'story-dougong',
    tag: '结构之魂 · 斗拱与榫卯',
    title: '不用一钉一铁的力学交响',
    caption:
      '中国传统木构建筑以“墙倒屋不塌”闻名于世。柱、梁、枋之间通过凹凸咬合的榫卯相连，柱顶层层叠置的斗拱不仅将深远的屋檐优雅托出，更像一套天然的柔性减震弹簧，在地震来袭时借由微小位移耗散能量，护佑古建历经千年而不倾。',
    relatedBuildingId: 'yingxian-muta',
    relatedLabel: '去看看应县木塔 →',
    image: '/images/yingxian-muta.jpg',
    gradient: 'linear-gradient(135deg, #6f4524 0%, #3a2618 100%)',
    watermark: '斗拱榫卯'
  },
  {
    id: 'story-roof',
    tag: '天际轮廓 · 屋顶形制',
    title: '飞檐反宇间的礼制与气候智慧',
    caption:
      '从至高无上的重檐庑殿顶，到潇洒飘逸的歇山顶、罕见独绝的岳阳楼盔顶，古建筑的屋顶曲线既是等级秩序的视觉表达，也暗合实用科学：陡峭的上坡利于迅速排泄雨水，微微翘起的飞檐则能让冬日低角度阳光斜照入室，同时在夏日投下清凉浓荫。',
    relatedBuildingId: 'yueyanglou',
    relatedLabel: '去看看岳阳楼 →',
    image: '/images/yueyanglou.jpg',
    gradient: 'linear-gradient(135deg, #8c2d19 0%, #3b1914 100%)',
    watermark: '翼角飞檐'
  },
  {
    id: 'story-bridge',
    tag: '土木先声 · 敞肩石拱',
    title: '早于欧洲千年的赵州桥奇迹',
    caption:
      '隋代匠师李春在赵州桥大拱券的两肩各开两个小拱，既大幅减轻桥身自重、节省石料，又在汛期为洪水让出泄水通道。28 道独立拱券并列砌筑的巧妙工法，更让单块拱石损坏时可以局部修补而不危及整座石桥。',
    relatedBuildingId: 'zhaozhouqiao',
    relatedLabel: '去看看赵州桥 →',
    image: '/images/zhaozhouqiao.jpg',
    gradient: 'linear-gradient(135deg, #355452 0%, #1d2b2b 100%)',
    watermark: '敞肩坦弧'
  },
  {
    id: 'story-garden',
    tag: '空间诗学 · 借景与框景',
    title: '方寸院落里藏下一片江南山水',
    caption:
      '江南私家园林并不追求宏大轴线，而是以曲廊、漏窗、月洞门与水面层层转折，将有限的土地化作无尽的游赏画卷。在苏州拙政园中，匠人甚至将园外千米之外的北寺塔“借”进园中视线，成就步移景异的东方空间美学。',
    relatedBuildingId: 'zhuozhengyuan',
    relatedLabel: '去看看拙政园 →',
    image: '/images/zhuozhengyuan.jpg',
    gradient: 'linear-gradient(135deg, #3e5940 0%, #1d2b20 100%)',
    watermark: '移步换景'
  }
]
