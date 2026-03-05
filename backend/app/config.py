import os
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
DB_URL = os.getenv("DB_URL", "sqlite:///./scribe.db")
WHISPER_MODEL = os.getenv("WHISPER_MODEL", "base")
HUGGINGFACE_API_TOKEN = "your_huggingface_api_token_here"