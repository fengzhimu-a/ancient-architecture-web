/**
 * 「一建一题」中国古建筑通识题库 & 朱砂印章档案
 * 每座建筑配 2 道精选通识选择题（答对即触发朱砂盖章并存入 MySQL stamps 表）
 */
export const buildingQuizzes = {
  taihedian: {
    buildingId: 'taihedian',
    buildingName: '太和殿',
    region: '北京',
    sealText: '太和寻迹',
    sealSub: '重檐庑殿 · 十兽孤例',
    questions: [
      {
        id: 'thd-q1',
        question: '太和殿垂脊前端一共设置了多少只脊兽，成为现存中国古建筑中的全国孤例？',
        options: ['7 只', '9 只', '10 只', '12 只'],
        answerIndex: 2,
        explanation:
          '古代最高等级宫殿屋脊通常至多设 9 只脊兽（九为阳数之极），唯独太和殿在第九只后破例加设第十只“行什”，彰显至高皇权。'
      },
      {
        id: 'thd-q2',
        question: '太和殿三层汉白玉须弥座四周伸出的 1142 个石雕龙头（螭首），主要起什么实用功能？',
        options: ['系挂宫灯照明', '暴雨时迅速排水，保护台基', '固定屋顶拉索', '标注时辰日晷'],
        answerIndex: 1,
        explanation:
          '每个汉白玉螭首口中皆凿有排水暗槽，大雨时上千龙头齐齐吐水，形成“千龙吐水”奇观，防止雨水积聚侵蚀三层台基。'
      }
    ]
  },

  'yingxian-muta': {
    buildingId: 'yingxian-muta',
    buildingName: '应县木塔',
    region: '山西',
    sealText: '木塔寻迹',
    sealSub: '无钉千年 · 斗拱博物',
    questions: [
      {
        id: 'yx-q1',
        question: '应县木塔外观可见五层六檐，但内部巧妙暗藏了四个结构暗层，因此整塔实际共有几层？',
        options: ['七层', '八层', '九层', '十一层'],
        answerIndex: 2,
        explanation:
          '应县木塔采用著名的“明五暗四”格局，四个暗层内密布斜撑与环梁，形成稳固的抗震套筒，使其历经千年强震依然挺立。'
      },
      {
        id: 'yx-q2',
        question: '梁思成先生当年实测应县木塔后，盛赞全塔汇集了 54 种辽代构法，称其为哪座“博物馆”？',
        options: ['砖雕博物馆', '斗拱博物馆', '彩画博物馆', '琉璃博物馆'],
        answerIndex: 1,
        explanation:
          '木塔各层共使用了 54 种形制各异的辽代斗拱，全靠凹凸榫卯咬合而未用一颗铁钉，堪称中国古代木构斗拱艺术的巅峰。'
      }
    ]
  },

  zhaozhouqiao: {
    buildingId: 'zhaozhouqiao',
    buildingName: '赵州桥',
    region: '河北',
    sealText: '安济寻迹',
    sealSub: '敞肩石拱 · 隋代先声',
    questions: [
      {
        id: 'zz-q1',
        question: '隋代匠师李春在赵州桥大拱两肩各开两个小拱（敞肩拱），下列哪项不是它的主要作用？',
        options: ['大幅减轻桥身自重与桥台压力', '汛期增加过水泄洪面积', '节省约 20% 石料', '作为行人与马车穿行的桥洞通道'],
        answerIndex: 3,
        explanation:
          '敞肩小拱位于河岸与河面高处，并不通行车马，而是用于减轻自重、节省石料，并在洪水暴涨时分流泄洪，比欧洲早出 1200 余年。'
      },
      {
        id: 'zz-q2',
        question: '赵州桥主拱由 28 道独立石拱券并列砌筑而成，这种“并列砌筑法”最大的维护优势是什么？',
        options: ['单块拱石损坏时可局部单独抽换修补', '可以让桥梁自动伸缩变宽', '便于拆装搬迁到其他河流', '使桥面完全呈现水平无坡度'],
        answerIndex: 0,
        explanation:
          '28 道拱券各自独立承重并用腰铁拉结，若某一道局部石块受损，工匠只需修复该道拱券而不必拆毁整座大桥。'
      }
    ]
  },

  zhuozhengyuan: {
    buildingId: 'zhuozhengyuan',
    buildingName: '拙政园',
    region: '江苏',
    sealText: '拙政寻迹',
    sealSub: '江南名园 · 移步换景',
    questions: [
      {
        id: 'zzy-q1',
        question: '拙政园中有一处堪称中国造园史绝唱的“借景”设计，巧妙将园外千米之外的哪座古建筑引入园中画卷？',
        options: ['寒山寺钟楼', '北寺塔', '虎丘塔', '雷峰塔'],
        answerIndex: 1,
        explanation:
          '站在拙政园中部临水特定视角西望，园外一公里外的报恩寺塔（北寺塔）宛如矗立于自家园林水面尽头，完美诠释“远借”巧思。'
      },
      {
        id: 'zzy-q2',
        question: '拙政园中部横跨池水的朱红色覆顶廊桥，在苏州园林中极为少见，它的雅称是什么？',
        options: ['十七孔桥', '小飞虹', '断桥残雪', '玉带桥'],
        answerIndex: 1,
        explanation:
          '“小飞虹”得名于南北朝诗句“飞虹长桥”，朱红桥栏与青灰黛瓦倒映碧水之中，宛如彩虹横卧清波，分隔出层次丰富的水景空间。'
      }
    ]
  },

  yueyanglou: {
    buildingId: 'yueyanglou',
    buildingName: '岳阳楼',
    region: '湖南',
    sealText: '洞庭寻迹',
    sealSub: '如意盔顶 · 天下名楼',
    questions: [
      {
        id: 'yyl-q1',
        question: '岳阳楼最独特、在中国现存大型古建筑中绝无仅有的屋顶形制叫什么？',
        options: ['攒尖顶', '硬山顶', '盔顶', '悬山顶'],
        answerIndex: 2,
        explanation:
          '岳阳楼顶盖采用四坡如意斗拱“盔顶”，曲线柔和饱满如古代将军铁盔，既凌云雄奇，又非常适应洞庭湖畔多风多雨的气候。'
      },
      {
        id: 'yyl-q2',
        question: '北宋庆历年间，哪位文学家应滕子京之邀写下千古名篇《岳阳楼记》，令岳阳楼名扬天下？',
        options: ['欧阳修', '范仲淹', '王勃', '苏轼'],
        answerIndex: 1,
        explanation:
          '公元 1046 年范仲淹作《岳阳楼记》，写下“先天下之忧而忧，后天下之乐而乐”，让这座木构名楼升华为中华文人精神象征。'
      }
    ]
  },

  budalagong: {
    buildingId: 'budalagong',
    buildingName: '布达拉宫',
    region: '西藏',
    sealText: '雪域寻迹',
    sealSub: '红白圣殿 · 藏汉合璧',
    questions: [
      {
        id: 'bdlg-q1',
        question: '布达拉宫外墙呈下厚上薄的“梯形收分”结构，并结合藏汉营造技艺，其最高处金顶采用了哪种屋顶工艺？',
        options: ['茅草平顶', '汉式鎏金铜瓦歇山顶', '玻璃穹顶', '青石叠涩拱顶'],
        answerIndex: 1,
        explanation:
          '红宫之巅融汇中原汉式宫殿飞檐与鎏金铜瓦歇山金顶，配以宝瓶法轮，在高原雪域蓝天下展现藏汉建筑文化交融的巅峰。'
      },
      {
        id: 'bdlg-q2',
        question: '布达拉宫建筑群由色彩对比鲜明的“白宫”与“红宫”组成，其中居中高耸的“红宫”主要承担什么功能？',
        options: ['宗教殿堂与历代灵塔殿', '粮草屯兵仓库', '天文观星台', '市集商铺区'],
        answerIndex: 0,
        explanation:
          '外围白宫主要用于政务与起居，居中制高点的红宫以庄严赭红色象征神圣与威严，内部集中供奉佛堂与历代达赖喇嘛灵塔殿。'
      }
    ]
  }
}

export const allSealCatalog = Object.values(buildingQuizzes).map((item) => ({
  buildingId: item.buildingId,
  buildingName: item.buildingName,
  region: item.region,
  sealText: item.sealText,
  sealSub: item.sealSub
}))

export function getQuizForBuilding(buildingId) {
  return buildingQuizzes[buildingId] || null
}
