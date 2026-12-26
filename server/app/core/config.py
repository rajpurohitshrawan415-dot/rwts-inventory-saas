from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    # Database configuration
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = "rwts_inventory"
    DB_USER: str = "rwts_app"
    DB_PASSWORD: str

    # JWT authentication configuration
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15

    # Email configuration
    BREVO_API_KEY: str = ""
    BREVO_SENDER_EMAIL: str = "rajpurohitshrawan415@gmail.com"
    BREVO_SENDER_NAME: str = "RWTS Inventory"

    # Comma-separated frontend origins
    FRONTEND_URL: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
