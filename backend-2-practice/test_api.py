import sys
sys.path.insert(0, './backend-2-practice')
from app import app

client = app.test_client()

print('GET /categories')
r = client.get('/categories')
print(r.status_code)
print(r.get_json())

print('GET /categories/1')
r = client.get('/categories/1')
print(r.status_code)
print(r.get_json())

print('GET /categories/99')
r = client.get('/categories/99')
print(r.status_code)
print(r.get_data(as_text=True))
