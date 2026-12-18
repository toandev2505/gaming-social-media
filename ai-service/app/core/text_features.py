from typing import Iterable
import numpy as np
from scipy.sparse import csr_matrix
from sklearn.base import BaseEstimator, TransformerMixin


def normalize_text(text: str | None) -> str:
    if not text:
        return ""
    return " ".join(text.strip().split())


class TextStatsExtractor(BaseEstimator, TransformerMixin):
    """Trích xuất đặc trưng thống kê nhẹ cho văn bản ngắn (title, post, comment)."""

    def fit(self, X: Iterable[str], y=None):
        return self

    def transform(self, X: Iterable[str]) -> csr_matrix:
        rows = []
        for text in X:
            s = normalize_text(text)
            length = len(s)
            upper_ratio = sum(1 for c in s if c.isupper()) / max(length, 1)
            digit_ratio = sum(1 for c in s if c.isdigit()) / max(length, 1)
            punct_count = s.count("!") + s.count("?") + s.count("@")
            rows.append([float(length), float(upper_ratio), float(digit_ratio), float(punct_count)])
        return csr_matrix(np.asarray(rows, dtype=np.float32))