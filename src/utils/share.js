// 分享工具
export function copyPlanText(plan) {
  let text = `【${plan.title}】\n${plan.subtitle}\n\n`
  text += `预算：${plan.budget?.total || ''}\n\n`

  if (plan.days) {
    plan.days.forEach(day => {
      text += `📅 ${day.date}\n`
      if (day.activities) {
        day.activities.forEach(a => {
          text += `  ${a.time} ${a.title} (${a.duration})\n    ${a.description}\n`
        })
      }
      text += '\n'
    })
  }

  text += '—— 由「旅行规划助手」生成'

  if (navigator.clipboard) {
    navigator.clipboard.writeText(text)
    return true
  }
  return false
}

// 微信分享（小程序环境 wx object 存在时）
export function shareToWechat(plan) {
  if (typeof wx !== 'undefined' && wx.shareAppMessage) {
    wx.shareAppMessage({
      title: `${plan.title} - 旅行规划助手`,
      desc: plan.subtitle || '',
      path: `/pages/detail/detail?plan=${encodeURIComponent(JSON.stringify(plan))}`
    })
  }
}

// 生成分享海报数据（用于 canvas 绘制）
export function generatePosterData(plan) {
  return {
    title: plan.title,
    subtitle: plan.subtitle,
    highlights: plan.highlights || [],
    budget: plan.budget?.total || '',
    days: plan.days?.length || 0,
    destination: plan.overview || ''
  }
}
