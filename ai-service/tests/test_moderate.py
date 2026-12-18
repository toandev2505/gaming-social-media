from fastapi.testclient import TestClient

from app.main import app
from app.services.moderator import ModeratorService


class DummyModel:
    classes_ = ["CLEAN", "TOXIC"]

    def predict_proba(self, X):
        n = X.shape[0]
        return [[0.9, 0.1] for _ in range(n)]


class DummyVectorizer:
    def transform(self, texts):
        from scipy.sparse import csr_matrix
        import numpy as np

        return csr_matrix(np.zeros((len(texts), 1), dtype=np.float32))


def test_moderate_endpoint_allow():
    service = ModeratorService(block_threshold=0.8)
    service.bundle = {
        "text_features": DummyVectorizer(),
        "stats_extractor": DummyVectorizer(),
        "model": DummyModel(),
    }
    app.state.moderator = service

    client = TestClient(app)
    res = client.post(
        "/api/v1/moderate",
        json={"source_type": "COMMENT", "text": "Video hay lắm bạn ơi"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["action"] == "ALLOW"
    assert body["label"] == "CLEAN"