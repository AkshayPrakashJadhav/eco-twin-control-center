import numpy as np
from sklearn.ensemble import IsolationForest
import xgboost as xgb
import time

class AIPipeline:
    def __init__(self):
        print("Initializing AI Pipeline (Isolation Forest & XGBoost)...")
        # 1. Anomaly Detection: Isolation Forest
        self.anomaly_detector = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
        # Train with baseline normal data (Power: 100-150, DryRoomTemp: 18-22, CoatingThickness: 95-105, Grid: 0.1-0.4)
        normal_data = np.random.normal(loc=[125, 20, 100, 0.25], scale=[10, 1, 2, 0.05], size=(500, 4))
        self.anomaly_detector.fit(normal_data)
        
        # 2. Demand Forecasting: XGBoost Regressor
        self.demand_model = xgb.XGBRegressor(objective='reg:squarederror', n_estimators=50, max_depth=3)
        # Train with dummy correlation
        X_train = np.random.normal(loc=[125, 20, 100, 0.25], scale=[15, 2, 5, 0.1], size=(500, 4))
        y_train = 1.05 * X_train[:, 0] + 5.0 * X_train[:, 1] - 5.0 * X_train[:, 3] + np.random.normal(0, 3, 500)
        self.demand_model.fit(X_train, y_train)
        print("AI Pipeline Ready.")

    def process(self, coating_power, dry_room_temp, coating_thickness, grid_price):
        features = np.array([[coating_power, dry_room_temp, coating_thickness, grid_price]])
        
        # 1. Anomaly Detection
        decision_score = self.anomaly_detector.decision_function(features)[0]
        # Normalize score between 0 and 1 (lower decision score = higher anomaly)
        anomaly_score = max(0.0, min(1.0, 0.5 - decision_score * 5.0))
        
        if dry_room_temp > 25 or coating_power > 165 or abs(coating_thickness - 100) > 10: # Hard constraints override
            anomaly_score = max(0.85, anomaly_score)

        # 2. Demand Prediction (XGBoost)
        predicted_demand = self.demand_model.predict(features)[0]
        
        # 3. Predictive Maintenance / Defect Risk
        maintenance_risk = "Low"
        if dry_room_temp > 25 or anomaly_score > 0.85:
            maintenance_risk = "High"
        elif dry_room_temp > 23 or anomaly_score > 0.6:
            maintenance_risk = "Medium"
            
        # 4. Optimization Engine (RL Scheduler logic)
        rl_action = "Active (Quality OK)"
        decision = None
        
        # Gate Logic
        if anomaly_score > 0.8:
            decision = {
                "id": int(time.time() * 1000),
                "action": "Halt Coating & Flag Batch",
                "reason": f"Anomaly detected (Score: {anomaly_score:.2f}). Defect risk high.",
                "confidence": round(anomaly_score * 100, 1),
                "requires_approval": True,
                "status": "pending"
            }
            rl_action = "Emergency Halt (Defect Risk)"
        elif grid_price > 0.35 and predicted_demand > 140:
            decision = {
                "id": int(time.time() * 1000),
                "action": "Throttle Non-Essential Load",
                "reason": f"High grid price & demand ({predicted_demand:.0f}kW). Auto-adjusting.",
                "confidence": 92.5,
                "requires_approval": False,
                "status": "executed"
            }
            rl_action = "Throttling (High Price)"
            
        return {
            "demand": round(float(predicted_demand), 2),
            "rl_scheduler": rl_action,
            "anomaly_score": round(float(anomaly_score), 2),
            "maintenance_risk": maintenance_risk,
            "fusion_decision": decision
        }
