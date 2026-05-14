from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json
import random
from datetime import datetime
from layer3_ai_engine.pipeline import AIPipeline

app = FastAPI()
ai_pipeline = AIPipeline()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.websocket("/ws/stream")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # Simulate Layer 1 Data (EV Battery Factory Sensors)
            coating_power = round(random.uniform(100.0, 150.0), 2)
            dry_room_temp = round(random.uniform(18.0, 22.0), 2)
            coating_thickness = round(random.uniform(95.0, 105.0), 2)
            grid_price = round(random.uniform(0.10, 0.40), 2)
            
            # Random spikes to trigger real anomalies (Battery defects)
            if random.random() < 0.1: coating_power += random.uniform(30, 50)
            if random.random() < 0.05: dry_room_temp += random.uniform(3, 8)
            if random.random() < 0.08: coating_thickness += random.uniform(10, 20)
            if random.random() < 0.05: grid_price += random.uniform(0.2, 0.6)

            # Layer 3 Processing (Actual ML Models)
            ai_data = ai_pipeline.process(coating_power, dry_room_temp, coating_thickness, grid_price)

            payload = {
                "time": datetime.now().strftime("%H:%M:%S"),
                "power": coating_power,
                "temp": dry_room_temp,
                "thickness": coating_thickness,
                "grid_price": grid_price,
                "efficiency": round(random.uniform(85, 98), 1),
                "carbon_footprint": round(coating_power * 0.45, 2),
                "ai": ai_data
            }
            await websocket.send_text(json.dumps(payload))
            await asyncio.sleep(2)
    except WebSocketDisconnect:
        print("Client disconnected")
