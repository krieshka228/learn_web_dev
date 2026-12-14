import sys
sys.path.insert(0, './backend-3-practice')
from app import app, db, Master

client = app.test_client()

with app.app_context():
    print("GET /masters")
    r = client.get("/masters")
    print(r.status_code)
    print(r.get_json())

    print("GET /masters?specialization=Парикмахер")
    r = client.get("/masters?specialization=Парикмахер")
    print(r.status_code)
    print(r.get_json())

    print("GET /masters/1")
    r = client.get("/masters/1")
    print(r.status_code)
    print(r.get_json())

    print("GET /masters/99")
    r = client.get("/masters/99")
    print(r.status_code)
    print(r.get_data(as_text=True))
