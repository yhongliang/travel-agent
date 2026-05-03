import os
from dotenv import load_dotenv

load_dotenv()

DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "sk-5409952022df4748b627a7342547b1a1")
DEEPSEEK_BASE_URL = "https://api.deepseek.com/chat/completions"

AMAP_API_KEY = os.getenv("AMAP_API_KEY", "06727394999fba925d6ba33d578fb5e4")
AMAP_BASE_URL = "https://restapi.amap.com/v3"
