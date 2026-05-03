import httpx
from config import AMAP_API_KEY, AMAP_BASE_URL


async def get_weather(city: str) -> dict:
    """查询指定城市的天气预报"""
    # 先获取城市 adcode
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{AMAP_BASE_URL}/config/district",
            params={"key": AMAP_API_KEY, "keywords": city, "subdistrict": 0}
        )
        data = resp.json()
        if data["status"] != "1" or not data.get("districts"):
            return {"error": f"未找到城市: {city}"}

        adcode = data["districts"][0]["adcode"]

        # 查询天气
        resp = await client.get(
            f"{AMAP_BASE_URL}/weather/weatherInfo",
            params={"key": AMAP_API_KEY, "city": adcode, "extensions": "all"}
        )
        weather = resp.json()
        if weather["status"] != "1" or not weather.get("forecasts"):
            return {"error": f"获取天气失败: {city}"}

        forecast = weather["forecasts"][0]
        result = {
            "city": forecast["city"],
            "report_time": forecast.get("reporttime", ""),
            "forecasts": []
        }
        for f in forecast.get("casts", []):
            result["forecasts"].append({
                "date": f["date"],
                "day_weather": f.get("dayweather", ""),
                "night_weather": f.get("nightweather", ""),
                "day_temp": f.get("daytemp", ""),
                "night_temp": f.get("nighttemp", ""),
                "day_wind": f.get("daywind", ""),
                "night_wind": f.get("nightwind", ""),
            })
        return result
