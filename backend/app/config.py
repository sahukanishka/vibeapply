from pydantic_settings import BaseSettings
from functools import lru_cache
from enum import Enum


class AIProvider(str, Enum):
    openai = "openai"
    deepseek = "deepseek"


class Settings(BaseSettings):
    ai_provider: AIProvider = AIProvider.openai
    openai_api_key: str = ""
    openai_model: str = "gpt-4o"
    openai_base_url: str = "https://api.openai.com/v1"
    deepseek_api_key: str = ""
    deepseek_model: str = "deepseek-chat"
    deepseek_base_url: str = "https://api.deepseek.com"
    database_url: str = "sqlite+aiosqlite:///./vibeapply.db"
    s3_bucket: str = ""
    aws_access_key: str = ""
    aws_secret_key: str = ""
    cors_origins: str = "*"
    max_file_size_mb: int = 10

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

    def get_active_api_key(self) -> str:
        if self.ai_provider == AIProvider.deepseek:
            return self.deepseek_api_key
        return self.openai_api_key

    def get_active_model(self) -> str:
        if self.ai_provider == AIProvider.deepseek:
            return self.deepseek_model
        return self.openai_model

    def get_active_base_url(self) -> str:
        if self.ai_provider == AIProvider.deepseek:
            return self.deepseek_base_url
        return self.openai_base_url


@lru_cache()
def get_settings() -> Settings:
    return Settings()
