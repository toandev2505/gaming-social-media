from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import re
from typing import Any
import joblib
import numpy as np
from scipy.sparse import hstack, issparse
from sklearn.pipeline import Pipeline

from app.core.config import settings

try:
    from training.train import normalize_text
except ImportError:
    URL_RE = re.compile(r"https?://\S+|www\.\S+|bit\.ly/\S+|t\.me/\S+", re.IGNORECASE)
    MENTION_RE = re.compile(r"@[\w.-]+")
    SPACE_RE = re.compile(r"\s+")

    def normalize_text(text: str) -> str:
        if not text:
            return ""
        s = text.lower()
        s = URL_RE.sub(" <url> ", s)
        s = MENTION_RE.sub(" <mention> ", s)
        s = re.sub(r"([a-zà-ỹ])\1{2,}", r"\1\1", s)
        s = SPACE_RE.sub(" ", s).strip()
        return s

URL_SCAM_RE = re.compile(
    r"(bit\.ly|tinyurl|t\.me|zalo\.me|free\s*(gem|card|acc)|nap\s*the\s*mien\s*phi|nhan\s*qua\s*mien\s*phi)",
    re.IGNORECASE,
)
STRONG_TOXIC_RE = re.compile(
    r"\b(oc\s*cho|óc\s*chó|do\s*rac|đồ\s*rác|xoa\s*game|xóa\s*game|danh\s*ngu|đánh\s*ngu)\b",
    re.IGNORECASE,
)


@dataclass
class ModerationResult:
    source_type: str
    label: str
    confidence: float
    action: str  # ALLOW | REVIEW | BLOCK


class ModeratorService:
    def __init__(
        self,
        model_path: str | Path | None = None,
        block_threshold: float | None = None,
        review_threshold: float | None = None,
    ) -> None:
        self.model_path = Path(
            model_path
            if model_path is not None
            else getattr(settings, "model_path", "artifacts/rf_moderation_bundle.joblib")
        )
        self.block_threshold = float(
            block_threshold if block_threshold is not None else getattr(settings, "block_threshold", 0.72)
        )
        self.review_threshold = float(
            review_threshold if review_threshold is not None else getattr(settings, "review_threshold", 0.45)
        )

        self.bundle: dict[str, Any] | None = None
        self.pipeline: Pipeline | None = None
        self.text_features: Any = None
        self.stats_extractor: Any = None
        self.model: Any = None
        self.classes: list[str] = []

        self.load()

    @property
    def is_loaded(self) -> bool:
        has_pipeline = self.pipeline is not None
        has_split_bundle = (
            self.model is not None
            and self.text_features is not None
            and self.stats_extractor is not None
        )
        return has_pipeline or has_split_bundle

    def load(self, model_path: str | Path | None = None) -> None:
        if model_path is not None:
            self.model_path = Path(model_path)

        loaded = joblib.load(self.model_path)
        self._load_bundle(loaded, self.model_path)

    def _load_bundle(self, loaded: object, path: Path) -> None:
        self.pipeline = None
        self.text_features = None
        self.stats_extractor = None
        self.model = None
        self.classes = []

        if isinstance(loaded, dict):
            self.bundle = loaded
            if "pipeline" in loaded:
                self.pipeline = loaded["pipeline"]
                self.classes = list(loaded.get("labels") or getattr(self.pipeline, "classes_", []))
                return

            if {"text_features", "stats_extractor", "model"}.issubset(loaded.keys()):
                self.text_features = loaded["text_features"]
                self.stats_extractor = loaded["stats_extractor"]
                self.model = loaded["model"]
                self.classes = list(loaded.get("labels") or getattr(self.model, "classes_", []))
                return

            estimator_key = "model" if "model" in loaded else ("clf" if "clf" in loaded else None)
            if estimator_key and "vectorizer" in loaded:
                estimator = loaded[estimator_key]
                self.pipeline = Pipeline([
                    ("vectorizer", loaded["vectorizer"]),
                    ("clf", estimator),
                ])
                self.classes = list(loaded.get("labels") or getattr(estimator, "classes_", []))
                return

            raise KeyError(f"Unsupported bundle keys in {path}: {list(loaded.keys())}")

        self.bundle = {"pipeline": loaded}
        self.pipeline = loaded  # type: ignore[assignment]
        self.classes = list(getattr(loaded, "classes_", []))

    def _predict_proba(self, raw_text: str, norm_text: str) -> np.ndarray:
        if self.pipeline is not None:
            return self.pipeline.predict_proba([norm_text])[0]

        if self.model is not None and self.text_features is not None and self.stats_extractor is not None:
            x_text = self.text_features.transform([norm_text])
            try:
                x_stats = self.stats_extractor.transform([raw_text])
            except Exception:
                x_stats = self.stats_extractor.transform([norm_text])

            if issparse(x_text) or issparse(x_stats):
                x = hstack([x_text, x_stats]).tocsr()
            else:
                x = np.hstack([np.asarray(x_text), np.asarray(x_stats)])
            return self.model.predict_proba(x)[0]

        raise RuntimeError("Moderator bundle is not properly initialized")

    def moderate(
        self,
        source_type_or_req: Any,
        text: str | None = None,
    ) -> ModerationResult:
        if text is None:
            req = source_type_or_req
            if isinstance(req, dict):
                source_type = str(req.get("source_type") or req.get("sourceType") or "UNKNOWN")
                raw_text = str(req.get("text") or "")
            else:
                source_type = str(
                    getattr(req, "source_type", None)
                    or getattr(req, "sourceType", None)
                    or "UNKNOWN"
                )
                raw_text = str(getattr(req, "text", "") or "")
        else:
            source_type = str(source_type_or_req)
            raw_text = str(text or "")

        norm = normalize_text(raw_text)
        probs = self._predict_proba(raw_text, norm)

        estimator = self.model if self.model is not None else self.pipeline
        classes = self.classes or list(getattr(estimator, "classes_", []))
        prob_map = {str(cls): float(p) for cls, p in zip(classes, probs)}

        risk_score = sum(p for cls, p in prob_map.items() if cls.upper() != "CLEAN")
        best_label = max(prob_map, key=prob_map.get) if prob_map else "CLEAN"
        best_prob = prob_map.get(best_label, 0.0)

        if URL_SCAM_RE.search(norm):
            return ModerationResult(
                source_type=source_type,
                label="SPAM",
                confidence=round(max(risk_score, 0.92), 4),
                action="BLOCK",
            )

        if risk_score >= self.block_threshold:
            action = "BLOCK"
            label = best_label if best_label.upper() != "CLEAN" else "TOXIC"
            confidence = round(risk_score, 4)
        elif risk_score >= self.review_threshold or STRONG_TOXIC_RE.search(norm):
            action = "REVIEW"
            label = best_label if best_label.upper() != "CLEAN" else "TOXIC"
            confidence = round(max(risk_score, 0.55), 4)
        else:
            action = "ALLOW"
            label = "CLEAN"
            confidence = round(best_prob, 4)

        return ModerationResult(
            source_type=source_type,
            label=label,
            confidence=confidence,
            action=action,
        )