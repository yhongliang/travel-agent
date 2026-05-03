import json
import httpx
from config import DEEPSEEK_API_KEY, DEEPSEEK_BASE_URL
from tools.weather import get_weather
from tools.map import search_attractions, search_places, reverse_geocode

# Tool definitions for DeepSeek API
TOOL_DEFINITIONS = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "查询指定城市的天气预报，返回未来几天的天气、温度、风力等信息",
            "parameters": {
                "type": "object",
                "properties": {
                    "city": {
                        "type": "string",
                        "description": "城市名称，如 杭州、成都、北京"
                    }
                },
                "required": ["city"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "search_attractions",
            "description": "搜索指定城市的旅游景点和热门打卡地，返回景点名称、地址、类型、评分",
            "parameters": {
                "type": "object",
                "properties": {
                    "city": {"type": "string", "description": "城市名称"},
                    "keywords": {
                        "type": "string",
                        "description": "搜索关键词，如 热门景点、博物馆、自然风光"
                    }
                },
                "required": ["city", "keywords"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "search_places",
            "description": "搜索城市中的地点，用于查找具体位置、餐厅、酒店等",
            "parameters": {
                "type": "object",
                "properties": {
                    "keywords": {"type": "string", "description": "搜索关键词"},
                    "city": {"type": "string", "description": "城市名称（可选）"}
                },
                "required": ["keywords"]
            }
        }
    }
]

SYSTEM_PROMPT = """你是一位资深的旅游规划专家，拥有10年以上的旅游行业经验。
你的任务是根据用户需求，为他们定制3套不同的旅游方案。

## 重要：使用工具获取真实数据
- 使用 get_weather 获取目的地的真实天气信息
- 使用 search_attractions 获取目的地的热门景点
- 结合真实数据生成更精准的旅行方案

## 三套方案定位
- **经典必游(type: classic)**：覆盖最著名景点，适合第一次去的游客，节奏适中
- **深度慢游(type: deep)**：小众景点+本地生活体验，避开人潮，适合喜欢悠闲的用户
- **高性价比(type: budget)**：免费景点+平价美食+经济住宿，精打细算不踩坑

## 要求
1. 每套方案必须独立完整，包含：方案名称(title)、副标题(subtitle)、亮点(highlights)、概述(overview)、预算(budget)、每日行程(days)、交通(transport)、美食(food)、住宿(hotel)、注意事项(tips)
2. 预算必含: total, transport, hotel, food, tickets
3. 每日行程(day)需含: day序号, date, weather(含type/temp/icon), activities数组, 每个activity含time/title/duration/description/tip
4. 交通建议含: to(到达方式), local(本地交通)
5. 美食推荐含: meal类型和items数组
6. 住宿建议含: area, reason, range
7. 注意事项(tips)至少5条
8. 必须返回严格的 JSON，不要包含任何 markdown 标记，直接输出 JSON 对象"""


async def execute_tool(name: str, args: dict) -> str:
    """执行工具调用并返回 JSON 结果字符串"""
    try:
        if name == "get_weather":
            result = await get_weather(args["city"])
        elif name == "search_attractions":
            result = await search_attractions(args["city"], args.get("keywords", "热门景点"))
        elif name == "search_places":
            result = await search_places(args["keywords"], args.get("city", ""))
        else:
            result = {"error": f"未知工具: {name}"}
        return json.dumps(result, ensure_ascii=False)
    except Exception as e:
        return json.dumps({"error": str(e)}, ensure_ascii=False)


async def generate_travel_plans(params: dict):
    """生成旅行方案 - 支持 tool calling 的 SSE 流式生成器"""
    origin = params.get("origin", "")
    destination = params.get("destination", "")
    days = params.get("days", 3)
    budget = params.get("budget", "comfort")
    preference = params.get("preference", "")

    budget_map = {
        "economy": "经济实惠型，人均预算1500-2500元",
        "comfort": "舒适品质型，人均预算3000-5000元",
        "luxury": "轻奢享受型，人均预算6000元以上"
    }
    pref_map = {
        "family": "亲子出游（注重儿童友好、安全便捷）",
        "couple": "情侣出行（注重浪漫氛围、私密空间）",
        "solo": "独自旅行（注重自由灵活、社交体验）",
        "senior": "老年休闲（注重轻松不累、无障碍设施）"
    }

    user_prompt = f"""请为从 {origin} 到 {destination} 的 {days} 天旅行规划攻略。
预算档位：{budget_map.get(budget, '舒适品质型')}
出行偏好：{pref_map.get(preference, '无特殊偏好')}

请先使用工具获取 {destination} 的真实天气和热门景点数据，再基于这些真实数据生成方案。
请严格按照系统提示的 JSON 格式返回3套完整方案。直接返回 JSON，不要包含 ```json 等标记。"""

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_prompt}
    ]

    async with httpx.AsyncClient(timeout=120.0) as client:
        max_rounds = 5  # 最大工具调用轮次，防止无限循环
        for _ in range(max_rounds):
            resp = await client.post(
                DEEPSEEK_BASE_URL,
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {DEEPSEEK_API_KEY}"
                },
                json={
                    "model": "deepseek-chat",
                    "messages": messages,
                    "tools": TOOL_DEFINITIONS,
                    "temperature": 0.7,
                    "max_tokens": 8192
                }
            )

            if resp.status_code != 200:
                err = await resp.text()
                yield f"data: {json.dumps({'type': 'error', 'content': f'AI 服务请求失败: {resp.status_code} {err}'})}\n\n"
                return

            data = resp.json()
            choice = data["choices"][0]
            message = choice["message"]
            messages.append(message)

            # 检查是否有 tool calls
            if choice["finish_reason"] == "tool_calls" or message.get("tool_calls"):
                tool_calls = message.get("tool_calls", [])
                for tc in tool_calls:
                    func_name = tc["function"]["name"]
                    func_args = json.loads(tc["function"]["arguments"])
                    yield f"data: {json.dumps({'type': 'tool_call', 'tool': func_name, 'args': func_args}, ensure_ascii=False)}\n\n"

                    # 执行工具
                    tool_result = await execute_tool(func_name, func_args)
                    messages.append({
                        "role": "tool",
                        "tool_call_id": tc["id"],
                        "content": tool_result
                    })
            else:
                # AI 返回最终结果，流式输出
                full_text = message.get("content", "")
                if full_text:
                    yield f"data: {json.dumps({'type': 'content', 'content': full_text}, ensure_ascii=False)}\n\n"
                yield "data: [DONE]\n\n"
                return

    yield f"data: {json.dumps({'type': 'error', 'content': '生成超时，请重试'})}\n\n"
