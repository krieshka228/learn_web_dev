from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from pydantic import BaseModel, Field, ValidationError

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///salon.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# --- Модели БД ---
class Service(db.Model):
    __tablename__ = 'services'
    id = db.Column(db.Integer, primary_key=True)
    categoryId = db.Column(db.Integer, nullable=False)
    title = db.Column(db.String(100), nullable=False)
    desc = db.Column(db.String(100), nullable=False)
    duration = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Float, nullable=False)

# --- Pydantic модель ---
class ServiceCreate(BaseModel):
    categoryId: int
    title: str = Field(..., min_length=1, max_length=100)
    desc: str = Field(..., min_length=1, max_length=100)
    duration: int = Field(..., ge=30, le=180) # 30 min to 3 hours
    price: float = Field(..., gt=0)

with app.app_context():
    db.create_all()

@app.route("/services", methods=["POST"])
def create_service():
    try:
        data = ServiceCreate(**request.json)
    except ValidationError as e:
        return jsonify(e.errors()), 422
    
    new_service = Service(**data.model_dump())
    db.session.add(new_service)
    db.session.commit()
    return jsonify({"id": new_service.id}), 201

if __name__ == "__main__":
    app.run(port=5000)
