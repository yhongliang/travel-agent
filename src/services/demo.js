// 演示数据 - 无需 API Key 即可体验完整流程
export function getDemoPlans(origin, destination, days, budget) {
  const budgetConfig = {
    economy: { total: '¥2800', transport: '¥600', hotel: '¥900', food: '¥700', tickets: '¥600' },
    comfort: { total: '¥4500', transport: '¥1200', hotel: '¥1600', food: '¥1000', tickets: '¥700' },
    luxury: { total: '¥8200', transport: '¥2500', hotel: '¥3500', food: '¥1500', tickets: '¥700' }
  }

  const demoPlans = [
    {
      type: 'classic',
      title: `经典必游 · ${destination}印象`,
      subtitle: `打卡${destination}最著名的景点，体验最地道的风土人情，适合首次到访的你`,
      highlights: [`${destination}必打卡景点`, '经典文化体验', '城市地标巡礼'],
      overview: `这是为首次前往${destination}的你精心设计的经典路线，覆盖了${destination}最核心的景点和最正宗的美食体验。节奏舒适，不走回头路，让你在${days}天内深度感受${destination}的魅力。`,
      budget: budgetConfig[budget] || budgetConfig.comfort,
      days: generateDemoDays(destination, days, 'classic'),
      transport: {
        to: `高铁 G7xx 从${origin}出发，约4-6小时抵达${destination}`,
        local: `地铁+公交+打车组合，${destination}公共交通发达，地铁覆盖主要景区`
      },
      food: [
        { meal: '早餐', items: ['当地特色早点', '老字号早餐铺', '豆浆油条'] },
        { meal: '午餐', items: ['地道本帮菜', '景区附近餐馆', '特色小吃'] },
        { meal: '晚餐', items: ['老字号餐厅', '夜市大排档', '网红美食'] },
        { meal: '小吃', items: ['当地特产糕点', '街头小吃', '特色饮品'] }
      ],
      hotel: {
        area: `${destination}市中心商圈附近`,
        reason: '交通便利，步行可达主要景点，周边餐饮购物方便',
        range: budget === 'economy' ? '¥200-350/晚' : budget === 'luxury' ? '¥800-1500/晚' : '¥400-600/晚'
      },
      tips: [
        `提前预订${destination}热门景点门票，避免排队`,
        '建议避开周末和节假日高峰出行',
        '随身携带身份证，部分景点需实名购票',
        '下载离线地图，部分景区信号可能不稳定',
        '注意防晒和补水，随身携带晴雨伞'
      ]
    },
    {
      type: 'deep',
      title: `深度慢游 · 寻味${destination}`,
      subtitle: `避开人潮，发现${destination}小众而美好的角落，像本地人一样生活`,
      highlights: ['小众文艺街区', '本地人私藏美食', '慢生活体验'],
      overview: `不走寻常路，深入${destination}的市井小巷，探访只有本地人才知道的美好角落。每一天都是与${destination}的深度对话，适合喜欢慢慢品味一座城市的你。`,
      budget: budgetConfig[budget] || budgetConfig.comfort,
      days: generateDemoDays(destination, days, 'deep'),
      transport: {
        to: `高铁/动车从${origin}出发，建议选择下午抵达的班次`,
        local: '推荐共享单车+步行，深入街头巷尾才能发现真正的城市味道'
      },
      food: [
        { meal: '早餐', items: ['本地人常去的早点摊', '菜市场里的老味道', '手工面点'] },
        { meal: '午餐', items: ['藏在巷子里的私房菜', '本地人食堂', '口碑小店'] },
        { meal: '晚餐', items: ['市井火锅/烧烤', '老街美食', '家庭式餐馆'] },
        { meal: '小吃', items: ['传统手作糕点', '路边摊经典款', '老街特产'] }
      ],
      hotel: {
        area: `${destination}老城区或文艺街区附近`,
        reason: '充满生活气息，周边有最地道的市井美食，步行探索感极佳',
        range: budget === 'economy' ? '¥150-280/晚' : budget === 'luxury' ? '¥600-1200/晚' : '¥300-500/晚'
      },
      tips: [
        '建议带一双舒适的步行鞋',
        '尝试与当地人交流，会有意外的惊喜',
        '不必按照时间表严格执行，随性才是最好的旅行方式',
        '留意街边不起眼的小店，往往藏有最地道的美味'
      ]
    },
    {
      type: 'budget',
      title: `高性价比 · 玩转${destination}`,
      subtitle: `精打细算也能玩得尽兴，免费景点+平价美食+实惠住宿全攻略`,
      highlights: ['免费景点合集', '平价美食地图', '超高性价比路线'],
      overview: `谁说旅行必须花大钱？这条路线精心挑选了${destination}性价比超高的景点和美食，让你花最少的钱，体验最多的精彩。特别适合学生党和预算有限但热爱旅行的你。`,
      budget: {
        total: budget === 'luxury' ? '¥3500' : budget === 'comfort' ? '¥2200' : '¥1600',
        transport: budget === 'luxury' ? '¥800' : '¥400',
        hotel: budget === 'luxury' ? '¥1200' : '¥600',
        food: budget === 'luxury' ? '¥800' : '¥400',
        tickets: budget === 'luxury' ? '¥700' : '¥200'
      },
      days: generateDemoDays(destination, days, 'budget'),
      transport: {
        to: `火车/动车从${origin}出发，建议选择早班车性价比更高`,
        local: '公交+共享单车为主，性价比最高，还能锻炼身体'
      },
      food: [
        { meal: '早餐', items: ['街头早点摊（人均10元）', '便利店简餐', '菜市场小吃'] },
        { meal: '午餐', items: ['大学城周边美食（实惠又好吃）', '快餐简餐', '当地特色面馆'] },
        { meal: '晚餐', items: ['夜市大排档（人均30-50元吃撑）', '实惠家常菜馆', '街边小吃集合'] },
        { meal: '小吃', items: ['路边摊经典款', '超市特产区', '街边小店'] }
      ],
      hotel: {
        area: `${destination}大学城或交通枢纽附近`,
        reason: '周边物价友好，交通便利，有多家高性价比连锁酒店可选',
        range: '¥100-250/晚'
      },
      tips: [
        `大部分博物馆和公园免费开放，提前查询开放时间`,
        '利用公共交通可以节省大量费用',
        '关注各景点优惠活动，学生证/老人证有折扣',
        '避开景区内餐饮，走出景区1公里价格便宜一半',
        '多人同行可以分摊住宿和拼车费用'
      ]
    }
  ]

  return demoPlans
}

function generateDemoDays(destination, days, type) {
  const activitiesMap = {
    classic: [
      { time: '08:30', title: '到达市区核心景点', duration: '2-3小时', description: `游览${destination}最著名的地标景点，感受城市的历史底蕴和文化魅力`, tip: '早上人少，光线适合拍照' },
      { time: '11:00', title: '参观著名博物馆/文化场所', duration: '1.5小时', description: '深入了解当地的历史文化，馆内收藏丰富', tip: '建议提前预约，部分场馆周一闭馆' },
      { time: '12:30', title: '品尝地道午餐', duration: '1小时', description: '在景区周边的老字号餐厅享用正宗本地美食', tip: '避开12:00-13:00用餐高峰' },
      { time: '14:00', title: '漫步城市公园/园林', duration: '2小时', description: '在城市绿肺中放松身心，欣赏自然与人文的融合之美', tip: '适合午后休闲散步' },
      { time: '16:30', title: '特色街区/商业街', duration: '1.5小时', description: '逛一逛最有特色的商业街，购买伴手礼', tip: '货比三家，景区附近价格偏高' },
      { time: '18:30', title: '晚餐 + 夜景', duration: '2小时', description: '品尝当地特色晚餐，饭后欣赏城市夜景', tip: '夜市通常在18:00后开始热闹' }
    ],
    deep: [
      { time: '09:00', title: '探索老城区小巷', duration: '2小时', description: `漫步在${destination}的老街小巷，发现隐藏在城市角落的历史建筑和故事`, tip: '放慢脚步，每条巷子都有惊喜' },
      { time: '11:30', title: '本地菜市场/集市', duration: '1小时', description: '像当地人一样逛菜市场，感受最真实的市井生活', tip: '菜市场里的熟食摊往往是最正宗的味道' },
      { time: '13:00', title: '私房小馆午餐', duration: '1小时', description: '在隐藏于街角的私房菜馆享用一顿慢午餐', tip: '推荐的私房菜通常需要提前预定' },
      { time: '15:00', title: '独立书店/咖啡馆', duration: '1.5小时', description: '在文艺街区的独立咖啡馆小坐，享受慢时光', tip: '很多咖啡馆有露台座位，适合发呆' },
      { time: '17:00', title: '手工艺体验/创意市集', duration: '1.5小时', description: '体验当地手工艺制作或逛创意市集', tip: '周末市集最热闹' },
      { time: '19:00', title: '本地人推荐的私房晚餐', duration: '1.5小时', description: '品尝只有本地人才知道的私房美味', tip: '让民宿老板推荐，往往有惊喜' }
    ],
    budget: [
      { time: '08:00', title: '免费公园/城市步道', duration: '2小时', description: `在${destination}最美的免费公园散步，呼吸新鲜空气`, tip: '早晨免费公园空气最好' },
      { time: '10:30', title: '免费博物馆/展览', duration: '1.5小时', description: '参观免费开放的博物馆，增长见识', tip: '凭身份证免费领票' },
      { time: '12:00', title: '大学城食堂/平价美食街', duration: '1小时', description: '在大学城周边享受物美价廉的午餐', tip: '大学食堂对外开放，价格实惠' },
      { time: '14:00', title: '免费地标打卡', duration: '2小时', description: '打卡城市免费地标建筑和文化街区', tip: '很多网红打卡点都是免费的' },
      { time: '16:30', title: '步行街/免费市集', duration: '1.5小时', description: '逛步行街，不为购物只为感受城市氛围', tip: '只看不买也是一种快乐' },
      { time: '18:30', title: '夜市逛吃', duration: '2小时', description: '在夜市花最少的钱体验最多的美食', tip: '夜市开市时间一般为18:00-23:00' }
    ]
  }

  const activities = activitiesMap[type] || activitiesMap.classic

  return Array.from({ length: days }, (_, i) => ({
    day: i + 1,
    date: `Day ${i + 1}`,
    weather: {
      type: ['晴', '多云', '晴转多云'][i % 3],
      temp: `${18 + i * 2}°C ~ ${26 + i * 2}°C`,
      icon: ['sunny', 'cloudy', 'partly'][i % 3]
    },
    activities: activities.map(act => ({ ...act }))
  }))
}
