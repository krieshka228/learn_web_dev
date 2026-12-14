from flask import Flask, jsonify

app = Flask(__name__)

categories = [
    { "id": 1, "name": "Стрижки и укладки", "servicesCount": 5 },
    { "id": 2, "name": "Маникюр и педикюр", "servicesCount": 5 },
    { "id": 3, "name": "Брови и ресницы", "servicesCount": 4 },
    { "id": 4, "name": "Спа-процедуры", "servicesCount": 4 }
]

@app.route("/categories", methods=["GET"])
def get_categories():
    return jsonify(categories), 200

@app.route("/categories/<int:category_id>", methods=["GET"])
def get_category(category_id):
    category = next((c for c in categories if c["id"] == category_id), None)
    if category:
        return jsonify(category), 200
    return "Category not found", 404

if __name__ == "__main__":
    app.run(debug=True, port=5000)
