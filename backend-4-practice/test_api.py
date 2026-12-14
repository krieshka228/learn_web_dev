import sys
sys.path.insert(0, './backend-4-practice')
from app import app

client = app.test_client()

print("--- Test 1: Valid ---")
r = client.post("/services", json={
    "categoryId": 3,
    "title": "Наращивание ресниц",
    "desc": "Огромные ресницы",
    "duration": 30,
    "price": 1500.0
})
print(r.status_code)

print("\n--- Test 2: Invalid price ---")
r = client.post("/services", json={
    "categoryId": 3,
    "title": "Наращивание ресниц",
    "desc": "Огромные ресницы",
    "duration": 30,
    "price": "бесплатно"
})
print(r.status_code)

print("\n--- Test 3: Invalid duration/price ---")
r = client.post("/services", json={
    "categoryId": 3,
    "title": "Наращивание ресниц",
    "desc": "",
    "duration": 0,
    "price": -1500.0
})
print(r.status_code)
