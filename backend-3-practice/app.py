from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///salon.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class Master(db.Model):
    __tablename__ = 'masters'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    specialization = db.Column(db.String(100), nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "specialization": self.specialization
        }

with app.app_context():
    db.create_all()
    # Initial data
    if Master.query.count() == 0:
        db.session.add(Master(name="Анна", specialization="Парикмахер"))
        db.session.add(Master(name="Мария", specialization="Визажист"))
        db.session.commit()

@app.route("/masters", methods=["GET"])
def get_masters():
    spec = request.args.get("specialization")
    query = Master.query
    if spec:
        query = query.filter_by(specialization=spec)
    masters = query.all()
    return jsonify([m.to_dict() for m in masters]), 200

@app.route("/masters/<int:master_id>", methods=["GET"])
def get_master(master_id):
    master = db.session.get(Master, master_id)
    if master:
        return jsonify(master.to_dict()), 200
    return "Master not found", 404

if __name__ == "__main__":
    app.run(debug=True, port=5000)
