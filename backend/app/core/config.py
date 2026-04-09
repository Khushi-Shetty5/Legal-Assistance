from __future__ import annotations

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(Path(__file__).parent.parent.parent / ".env"),
        env_file_encoding="utf-8"
    )

    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db: str = "legalmind"

    # Comma-separated. Include 5174 when Vite picks the next port; 127.0.0.1 for non-localhost resolution.
    cors_origins: str = (
        "http://localhost:5173,http://localhost:5174,"
        "http://127.0.0.1:5173,http://127.0.0.1:5174"
    )

    llm_provider: str = "dummy"  # openai | groq | ollama | dummy

    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"

    groq_api_key: str | None = None
    groq_model: str = "llama-3.1-70b-versatile"

    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "llama3.1"

    xai_api_key: str | None = None


settings = Settings()

