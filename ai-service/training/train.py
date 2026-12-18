from pathlib import Path
import re
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import FeatureUnion, Pipeline

DATA_PATH = Path("training/dataset_vn_gaming.csv")
OUT_PATH = Path("artifacts/rf_moderation_bundle.joblib")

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


def main() -> None:
    df = pd.read_csv(DATA_PATH).dropna(subset=["text", "label"])
    df["norm_text"] = df["text"].astype(str).map(normalize_text)

    X = df["norm_text"]
    y = df["label"].astype(str).str.upper()

    test_size = 0.2 if len(df) >= 20 and y.value_counts().min() >= 2 else 0.0
    if test_size > 0:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42, stratify=y
        )
    else:
        X_train, y_train = X, y
        X_test, y_test = None, None

    features = FeatureUnion(
        [
            (
                "word",
                TfidfVectorizer(
                    ngram_range=(1, 2),
                    min_df=1,
                    max_features=15000,
                    sublinear_tf=True,
                ),
            ),
            (
                "char_wb",
                TfidfVectorizer(
                    analyzer="char_wb",
                    ngram_range=(3, 5),
                    min_df=1,
                    max_features=25000,
                    sublinear_tf=True,
                ),
            ),
        ]
    )

    clf = RandomForestClassifier(
        n_estimators=300,
        class_weight="balanced_subsample",
        random_state=42,
        n_jobs=-1,
    )

    pipeline = Pipeline([("features", features), ("clf", clf)])
    pipeline.fit(X_train, y_train)

    if X_test is not None:
        preds = pipeline.predict(X_test)
        print(classification_report(y_test, preds, zero_division=0))

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    bundle = {
        "pipeline": pipeline,
        "labels": list(pipeline.classes_),
        "version": "rf-vn-gaming-v1",
    }
    joblib.dump(bundle, OUT_PATH)
    print(f"Saved model bundle to {OUT_PATH}")


if __name__ == "__main__":
    main()