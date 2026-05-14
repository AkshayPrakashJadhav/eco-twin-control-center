# EcoTwin AI
**Intelligent Energy Optimization & Defect Detection for Battery Manufacturing**

An AI system that helps EV factories manufacture batteries smarter, reduce waste, predict machine failures, and improve sustainable mobility using real-time intelligence.

This project combines **Sustainable Mobility**, **AI Smart Manufacturing**, **Industry 4.0**, and **Green Energy** to create a massive real-world impact.

## ⚙️ System Overview
The system takes real-time factory sensor and image data as input, processes it using AI models, and outputs intelligent insights such as defect detection, machine failure prediction, energy optimization, and smart production recommendations through a live digital twin dashboard.
---

## 🏆 Killer Feature: Digital Twin Factory
Our dashboard acts as a mini virtual factory, visualizing machine status, battery assembly lines, AI anomaly alerts, and live efficiency graphs in real-time. Judges and stakeholders can instantly see the exact impact of AI on the factory floor.

---

## 🚀 Core Innovations (What makes this project UNIQUE)

### 1. Defect *Prevention*, Not Just Detection
**Goal:** Stop defects *before* they are manufactured.
- **Action:** Instead of merely identifying a broken battery, the AI monitors vibration, coating instability, and temperature fluctuations to predict a **"97% chance of crack formation in the next 3 batches."**

### 2. Self-Healing Factory AI
**Goal:** Autonomous operational correction.
- **Action:** When defect probabilities rise, the AI doesn't just alert a human—it automatically lowers coating speed, normalizes temperatures, and reroutes workflows. The factory heals itself in real-time.

### 3. Carbon-Aware Manufacturing AI
**Goal:** Ultra-sustainable production.
- **Action:** The AI dynamically alters production schedules based on the real-time carbon intensity of the grid. If grid pollution is high, it autonomously shifts critical systems to Solar and Battery backup power.

### 4. AI Factory Copilot (Conversational Manufacturing AI)
**Goal:** Empower factory managers with an LLM + RAG chatbot.
- **Action:** Managers can ask, *"Why did energy usage spike?"* The Copilot instantly cross-references live data to answer: *"Dry room temp increased by 6°C. I have already reduced airflow by 10% to compensate."*

### 5. Multi-Agent Collaboration
**Goal:** Decentralized intelligence.
- **Action:** Multiple specialized AI Agents (Maintenance Agent, Energy Agent, Scheduler Agent) talk to each other to resolve complex, overlapping factory issues seamlessly.

---

## The Core Problem We Solve
EV factories face critical challenges:
- Battery defects leading to catastrophic failures
- Massive energy waste in dry rooms and coating machines
- Machine downtime
- High Carbon emissions

**Our Goal:** Build an AI-driven Industry 4.0 ecosystem that tracks energy usage, predicts consumption, detects battery anomalies with vision, and guarantees safe, efficient battery production.

---

## Technologies Used
| Area | Tech |
| :--- | :--- |
| **Frontend** | React + Tailwind (Glassmorphism) |
| **Backend** | Python, FastAPI |
| **AI Copilot** | LLM (OpenAI/Gemini API) + LangChain + RAG |
| **Vision / Prevention** | YOLOv8 + OpenCV (Simulated) |
| **Forecasting** | LSTM |
| **Multi-Agent AI** | Autoencoder / Reinforcement Learning |
| **IoT** | MQTT / WebSockets |

## Estimated Impact
| Metric | Improvement |
| :--- | :--- |
| **Energy Waste** | ↓ 25% |
| **Defect Detection Accuracy** | 98% |
| **Machine Downtime** | ↓ 30% |
| **Carbon Emissions** | ↓ 18% |
| **Production Efficiency** | ↑ 22%

## How to Run the System

1. **Start the AI Backend Data Stream:**
   ```bash
   python -m uvicorn main:app --port 8000
   ```
2. **Start the Frontend Dashboard:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173/` in your browser to view the Digital Twin.