const API_BASE = '/api'

export async function generateTravelPlans(params, onChunk) {
  const response = await fetch(`${API_BASE}/plans/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      origin: params.origin,
      destination: params.destination,
      days: params.days,
      budget: params.budget,
      preference: params.preference
    })
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`服务请求失败: ${response.status} ${err}`)
  }

  let fullText = ''
  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value, { stream: true })
    const lines = chunk.split('\n').filter(line => line.startsWith('data: '))

    for (const line of lines) {
      const data = line.slice(6).trim()
      if (data === '[DONE]') continue

      try {
        const json = JSON.parse(data)
        if (json.type === 'content') {
          fullText += json.content
          if (onChunk) onChunk(fullText)
        } else if (json.type === 'tool_call') {
          // 可用于 UI 展示工具调用状态
          console.log(`[Tool] ${json.tool}:`, json.args)
        } else if (json.type === 'error') {
          throw new Error(json.content)
        }
      } catch (e) {
        if (e.message.startsWith('服务请求') || e.message.startsWith('AI 服务')) {
          throw e
        }
      }
    }
  }

  return parseAIResponse(fullText)
}

function parseAIResponse(text) {
  let cleaned = text.trim()
  cleaned = cleaned.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '')

  try {
    const result = JSON.parse(cleaned)
    if (result.plans && Array.isArray(result.plans)) {
      return result.plans
    }
    throw new Error('返回数据格式不正确')
  } catch (e) {
    const match = cleaned.match(/\{[\s\S]*"plans"[\s\S]*\}/)
    if (match) {
      try {
        const result = JSON.parse(match[0])
        if (result.plans && Array.isArray(result.plans)) {
          return result.plans
        }
      } catch {}
    }
    throw new Error(`AI 返回数据解析失败: ${e.message}`)
  }
}
