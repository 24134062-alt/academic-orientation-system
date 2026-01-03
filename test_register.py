import requests
import json
from datetime import datetime

url = "http://localhost:8000/auth/register"
data = {
    "email": f"test_user_{int(datetime.now().timestamp())}@example.com",
    "password": "password123",
    "name": "Test User",
    "institution": "HCMUT",
    "year": 3,
    "role": "student"
}

try:
    response = requests.post(url, json=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
