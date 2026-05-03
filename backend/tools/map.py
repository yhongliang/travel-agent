import httpx
from config import AMAP_API_KEY, AMAP_BASE_URL


async def search_places(keywords: str, city: str = "") -> list:
    """搜索地点（输入联想）"""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{AMAP_BASE_URL}/assistant/inputtips",
            params={
                "key": AMAP_API_KEY,
                "keywords": keywords,
                "city": city,
                "datatype": "all"
            }
        )
        data = resp.json()
        if data["status"] != "1" or not data.get("tips"):
            return []
        return [
            {"name": t["name"], "address": t.get("district", ""), "location": t.get("location", "")}
            for t in data["tips"]
            if t.get("name") and t.get("district")
        ]


async def search_attractions(city: str, keywords: str = "热门景点") -> list:
    """搜索城市旅游景点"""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{AMAP_BASE_URL}/place/text",
            params={
                "key": AMAP_API_KEY,
                "keywords": keywords,
                "city": city,
                "types": "110000|140000",
                "offset": 10
            }
        )
        data = resp.json()
        if data["status"] != "1" or not data.get("pois"):
            return []
        return [
            {
                "name": p["name"],
                "address": p.get("address", ""),
                "type": p.get("type", ""),
                "rating": p.get("biz_ext", {}).get("rating", ""),
                "location": p.get("location", "")
            }
            for p in data["pois"]
        ]


async def reverse_geocode(lng: float, lat: float) -> dict:
    """逆地理编码 - 根据坐标获取地址"""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{AMAP_BASE_URL}/geocode/regeo",
            params={
                "key": AMAP_API_KEY,
                "location": f"{lng},{lat}",
                "extensions": "base"
            }
        )
        data = resp.json()
        if data["status"] != "1" or not data.get("regeocode"):
            raise ValueError("定位失败")
        addr = data["regeocode"]["addressComponent"]
        return {
            "city": addr.get("city") or addr.get("province", ""),
            "district": addr.get("district", ""),
            "address": data["regeocode"].get("formatted_address", "")
        }
