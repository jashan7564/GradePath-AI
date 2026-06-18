"""GradePath AI prediction script.

Usage:
  python predict.py '{"Hours_Studied":25,"Attendance":90,"Sleep_Hours":7,"Previous_Scores":70}'

Prints only the numeric prediction so the Node backend can parse it.
"""
import json
import os
import sys

try:
    import joblib
    import pandas as pd
except Exception:
    joblib = None
    pd = None

BASE_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(BASE_DIR, "model.pkl")
COLUMNS_PATH = os.path.join(BASE_DIR, "model_columns.pkl")

APP_FEATURES = [
    "Hours_Studied",
    "Attendance",
    "Sleep_Hours",
    "Previous_Scores",
    "Motivation_Level",
    "Internet_Access",
]

DEFAULT_SAMPLE = {
    "Hours_Studied": 22,
    "Attendance": 86,
    "Sleep_Hours": 7,
    "Previous_Scores": 68,
    "Motivation_Level": "Medium",
    "Internet_Access": "Yes",
}


def number(value, fallback):
    try:
        return float(value)
    except Exception:
        return fallback


def fallback_prediction(sample):
    hours = number(sample.get("Hours_Studied"), 20)
    attendance = number(sample.get("Attendance"), 75)
    sleep = number(sample.get("Sleep_Hours"), 7)
    previous = number(sample.get("Previous_Scores"), 60)
    motivation = sample.get("Motivation_Level", "Medium")
    internet = sample.get("Internet_Access", "Yes")

    sleep_score = max(0, 100 - abs(7.5 - sleep) * 10)
    motivation_boost = 4 if motivation == "High" else 1 if motivation == "Medium" else -4
    internet_boost = 1.5 if internet == "Yes" else -2

    score = (
        previous * 0.42
        + attendance * 0.24
        + min(hours * 2.4, 100) * 0.22
        + sleep_score * 0.12
        + motivation_boost
        + internet_boost
    )
    return max(25, min(98, score))


def normalize_sample(raw):
    sample = {**DEFAULT_SAMPLE, **(raw or {})}
    return {feature: sample.get(feature, DEFAULT_SAMPLE[feature]) for feature in APP_FEATURES}


def main():
    raw_sample = json.loads(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SAMPLE
    sample = normalize_sample(raw_sample)

    if joblib and pd and os.path.exists(MODEL_PATH) and os.path.exists(COLUMNS_PATH):
        model = joblib.load(MODEL_PATH)
        model_columns = joblib.load(COLUMNS_PATH)
        df = pd.DataFrame([sample])
        df = pd.get_dummies(df)
        df = df.reindex(columns=model_columns, fill_value=0)
        prediction = float(model.predict(df)[0])
    else:
        prediction = fallback_prediction(sample)

    print(round(prediction, 1))


if __name__ == "__main__":
    main()
