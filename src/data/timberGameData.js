/**
 * 「木构工坊 · 榫卯与斗拱试炼」三关交互小游戏配置数据
 */

export const gameStages = [
  {
    id: 1,
    numeral: '壹',
    title: '燕尾榫合契',
    subtitle: '辨形 · 旋向 · 防拉脱',
    goal: '观察左侧木梁的梯形卯眼，挑选正确榫头并旋转至对正角度，点击「推入合契」。',
    knowledge:
      '燕尾榫呈“外宽内窄”梯形，一旦横向嵌合，无论受到多大的水平拉力都会越拉越紧，是古建梁枋防脱的经典构法。'
  },
  {
    id: 2,
    numeral: '贰',
    title: '梁柱穿插落销',
    subtitle: '贯梁 · 落楔 · 零铁钉',
    goal: '先挑选带暗槽的穿插枋并调至水平穿入立柱，再用木槌连敲 3 下落入木销锁死节点。',
    knowledge:
      '大木作梁柱相交时，往往在榫卯接缝中再垂直打入一根略带锥度的“木销（木楔）”，不用一颗铁钉便能将整组框架牢牢锁紧。'
  },
  {
    id: 3,
    numeral: '叁',
    title: '筑造斗拱 · 抗震试炼',
    subtitle: '五层叠构 · 7 级地震测试',
    goal: '遵循真实受力顺序自下而上依次安放 5 件斗拱木构，筑成后点击「开启 7 级地震试炼」！',
    knowledge:
      '斗拱如同一副弹性木质减震器：强震来袭时，各层斗与拱通过榫卯微幅滑移摩擦消耗地震能量，实现“墙倒屋不塌、千年震不毁”。'
  }
]

// 第一关：燕尾榫候选项
export const dovetailPieces = [
  {
    id: 'straight',
    name: '直方榫',
    hint: '上下平直无倒角',
    initialRotation: 0,
    errorTip: '直方榫虽能滑入，但毫无防脱斜度——遇风荷载水平拉力极易脱出！请改选外宽内窄的「燕尾榫」。'
  },
  {
    id: 'dovetail',
    name: '燕尾榫',
    hint: '外宽内窄梯形自锁',
    initialRotation: 180,
    correctRotation: 0
  },
  {
    id: 'stepped',
    name: '阶梯契',
    hint: '单侧折角错口',
    initialRotation: 90,
    errorTip: '阶梯契轮廓与左侧对称梯形卯眼不吻合，无法推入！请细看卯口几何形状。'
  }
]

// 第二关：梁柱穿插枋候选项
export const beamPieces = [
  {
    id: 'solid',
    name: '无槽实木枋',
    hint: '中段实心无销孔',
    initialRotation: 0,
    errorTip: '实木枋中段未开暗槽与销孔，即便穿入也无法落销锁紧，受力后容易左右窜动！'
  },
  {
    id: 'notched',
    name: '暗槽穿插枋',
    hint: '中段开槽留销眼',
    initialRotation: 90,
    correctRotation: 0
  },
  {
    id: 'short',
    name: '半截短枋',
    hint: '长度不足以贯通柱身',
    initialRotation: 0,
    errorTip: '木枋过短，未能贯穿立柱两侧出头，无法承托对侧梁架荷载！'
  }
]

// 第三关：五铺作斗拱组件（order 1..5 为正确筑造顺序，trayOrder 为木料盘打乱展示顺序）
export const dougongParts = [
  {
    id: 'ludou',
    order: 1,
    trayOrder: 3,
    name: '坐斗（栌斗）',
    role: '底层承重基座',
    tip: '稳坐柱头最下方，上开十字卯口，是整朵斗拱承上启下的“第一块基石”。'
  },
  {
    id: 'huagong',
    order: 2,
    trayOrder: 1,
    name: '华拱（底层弓臂）',
    role: '首层向外挑檐',
    tip: '像弓臂般嵌入坐斗卯口，将上方荷载首次向外挑出并汇入中心。'
  },
  {
    id: 'sandou',
    order: 3,
    trayOrder: 5,
    name: '散斗（垫木群）',
    role: '拱端承托小斗',
    tip: '安放于底层弓臂的中心与两端，垫平接缝并托起更宽阔的上层大拱。'
  },
  {
    id: 'mangong',
    order: 4,
    trayOrder: 2,
    name: '慢拱（二层挑臂）',
    role: '二次展翼出檐',
    tip: '跨度更大的第二重弓形横木，令深远屋檐的重量层层分散、柔和过渡。'
  },
  {
    id: 'liaoyanfang',
    order: 5,
    trayOrder: 4,
    name: '撩檐枋与檐檩',
    role: '承檐压顶横梁',
    tip: '压顶贯通整组斗拱，直接承托上方屋面椽木与飞檐，整朵斗拱大功告成！'
  }
]

export const dougongTrayParts = [...dougongParts].sort(
  (a, b) => a.trayOrder - b.trayOrder
)
