from pathlib import Path
import joblib
import pandas as pd
from scipy.sparse import hstack
from sklearn.metrics import classification_report, confusion_matrix

from app.core.text_features import normalize_text

ROOT_DIR = Path(__file__).resolve().parents[1]
DEFAULT_DATA = ROOT_DIR / "training" / "datasets" / "processed" / "eval_dataset.csv"
DEFAULT_BUNDLE = ROOT_DIR / "artifacts" / "rf_moderation_bundle.joblib"


def main(data_path: Path = DEFAULT_DATA, bundle_path: Path = DEFAULT_BUNDLE) -> None:
    df = pd.read_csv(data_path).dropna(subset=["text", "label"])
    texts = df["text"].astype(str).map(normalize_text)
    y_true = df["label"].astype(str)

    bundle = joblib.load(bundle_path)
    X = hstack([
        bundle["text_features"].transform(texts),
        bundle["stats_extractor"].transform(texts),
    ])
    y_pred = bundle["model"].predict(X)

    print("Confusion Matrix:")
    print(confusion_matrix(y_true, y_pred))
    print("\nClassification Report:")
    print(classification_report(y_true, y_pred))


if __name__ == "__main__":
    main()