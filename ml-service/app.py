from flask import Flask, request, jsonify
from sklearn.ensemble import IsolationForest
import numpy as np

app = Flask(__name__)

# Synthetic reference profile for demonstration only.
# In a real system, train and validate on authorized, representative transaction data.
rng = np.random.default_rng(42)
normal_amounts = rng.lognormal(mean=7.0, sigma=0.8, size=600)
model = IsolationForest(contamination=0.06, random_state=42)
model.fit(np.column_stack([np.log1p(normal_amounts), rng.integers(0, 8, 600)]))

@app.get("/health")
def health():
    return {"status": "ok", "model": "demo-isolation-forest"}

@app.post("/score")
def score():
    body = request.get_json(silent=True) or {}
    try:
        amount = float(body.get("amount", 0))
        category = str(body.get("category", "Other"))
        if amount <= 0:
            return jsonify({"error": "amount must be positive"}), 400
        categories = ["Food", "Travel", "Shopping", "Bills", "Health", "Education", "Other", "Salary"]
        cat_code = categories.index(category) if category in categories else 6
        raw = int(model.predict([[np.log1p(amount), cat_code]])[0])
        decision = float(model.decision_function([[np.log1p(amount), cat_code]])[0])
        # Convert model decision to a bounded demo risk score.
        risk = float(np.clip(0.5 - decision * 2.2, 0, 1))
        flagged = bool(raw == -1 or risk >= 0.78)
        return jsonify({"risk_score": round(risk, 3), "flagged": flagged,
                        "message": "Review this unusual transaction" if flagged else "No demo anomaly detected"})
    except (TypeError, ValueError):
        return jsonify({"error": "invalid input"}), 400

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
