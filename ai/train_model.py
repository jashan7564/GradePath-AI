"""Train the GradePath AI score prediction model.

This version trains only on the fields collected by the app/backend so the
runtime prediction input matches the training columns more reliably.
"""
import os
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

BASE_DIR = os.path.dirname(__file__)
DATA_PATH = os.path.join(BASE_DIR, "student_data.csv")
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

print("Starting GradePath AI model training...")

data = pd.read_csv(DATA_PATH)
data.columns = data.columns.str.replace(" ", "_")

missing = [column for column in [*APP_FEATURES, "Exam_Score"] if column not in data.columns]
if missing:
    raise ValueError(f"Missing required column(s) in student_data.csv: {', '.join(missing)}")

model_data = data[[*APP_FEATURES, "Exam_Score"]].copy()
model_data = model_data.fillna("Unknown")

X = pd.get_dummies(model_data[APP_FEATURES])
y = model_data["Exam_Score"]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
)

model = RandomForestRegressor(
    n_estimators=250,
    random_state=42,
    max_depth=10,
    min_samples_leaf=2,
)
model.fit(X_train, y_train)

predictions = model.predict(X_test)
mae = mean_absolute_error(y_test, predictions)
r2 = r2_score(y_test, predictions)

print("Model performance:")
print(f"Mean Absolute Error: {mae:.2f}")
print(f"R2 Score: {r2:.2f}")

joblib.dump(model, MODEL_PATH)
joblib.dump(X.columns.tolist(), COLUMNS_PATH)

print("Training complete.")
print(f"Model saved to: {MODEL_PATH}")
print(f"Columns saved to: {COLUMNS_PATH}")
