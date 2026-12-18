from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "LeeMed Moderation API"
    model_path: str = "artifacts/rf_moderation_bundle.joblib"
    block_threshold: float = 0.80
    host: str = "0.0.0.0"
    port: int = 8001

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()