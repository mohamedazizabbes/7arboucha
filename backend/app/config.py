from datetime import date, datetime, time

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Read from env vars prefixed CC_ (e.g. CC_DATABASE_URL) or backend/.env. No secrets here."""

    model_config = SettingsConfigDict(env_prefix="CC_", env_file=".env", extra="ignore")

    app_name: str = "Care circle API"
    database_url: str = "sqlite:///./carecircle.db"
    # The demo runs on a fixed clock so every screen and test sees the same day.
    today: date = date(2026, 12, 9)
    now_time: time = time(21, 30)
    # Recreate and reseed the fictional demo data on every start.
    reseed_on_start: bool = True
    allowed_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]


settings = Settings()


def demo_now() -> datetime:
    return datetime.combine(settings.today, settings.now_time)
