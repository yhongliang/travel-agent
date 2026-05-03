from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from tools.weather import get_weather
from tools.map import search_places, search_attractions, reverse_geocode
from services.ai_service import generate_travel_plans

app = FastAPI(title="旅行规划助手 API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GenerateParams(BaseModel):
    origin: str = ""
    destination: str = ""
    days: int = 3
    budget: str = "comfort"
    preference: str = ""


@app.post("/api/plans/generate")
async def api_generate_plans(params: GenerateParams):
    """生成旅行方案 (SSE 流式)"""
    return StreamingResponse(
        generate_travel_plans(params.model_dump()),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive"
        }
    )


@app.get("/api/tools/weather")
async def api_weather(city: str = Query(..., description="城市名称")):
    """查询天气"""
    return await get_weather(city)


@app.get("/api/tools/places/search")
async def api_search_places(
    keywords: str = Query(..., description="搜索关键词"),
    city: str = Query("", description="城市名称")
):
    """搜索地点"""
    return await search_places(keywords, city)


@app.get("/api/tools/attractions")
async def api_attractions(
    city: str = Query(..., description="城市名称"),
    keywords: str = Query("热门景点", description="搜索关键词")
):
    """搜索景点"""
    return await search_attractions(city, keywords)


class GeocodeParams(BaseModel):
    lng: float
    lat: float


@app.post("/api/tools/geocode/reverse")
async def api_reverse_geocode(params: GeocodeParams):
    """逆地理编码"""
    return await reverse_geocode(params.lng, params.lat)


@app.get("/api/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8080, reload=True)
