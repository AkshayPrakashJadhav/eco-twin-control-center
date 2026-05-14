# pyrefly: ignore [missing-import]
import paho.mqtt.client as mqtt
import json

def on_connect(client, userdata, flags, rc):
    print(f"Connected to MQTT broker with result code {rc}")
    # Subscribe to different sensor topics
    client.subscribe("factory/+/power")
    client.subscribe("factory/+/temperature")
    client.subscribe("external/weather")
    client.subscribe("utility/grid")

def on_message(client, userdata, msg):
    try:
        payload = json.loads(msg.payload.decode())
        topic = msg.topic
        print(f"Received data on {topic}: {payload}")
        # TODO: Route to Layer 2 (Kafka/DB/Stream)
    except json.JSONDecodeError:
        print("Failed to decode message")

if __name__ == "__main__":
    client = mqtt.Client()
    client.on_connect = on_connect
    client.on_message = on_message
    
    # Mock connection to a local broker
    # client.connect("localhost", 1883, 60)
    # client.loop_forever()
    print("MQTT Ingestion initialized.")
