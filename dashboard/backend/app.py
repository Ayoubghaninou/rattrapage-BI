"""
Flask API Backend - Serves pre-computed JSON data for the React/D3.js dashboard.
"""

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")

# In-memory cache: load all JSON files once at startup
_cache = {}

def _load(filename):
    if filename not in _cache:
        with open(os.path.join(DATA_DIR, filename), "r") as f:
            _cache[filename] = json.load(f)
    return _cache[filename]

@app.route("/api/kpis")
def kpis():
    return jsonify(_load("kpis.json"))

@app.route("/api/monthly")
def monthly():
    return jsonify(_load("monthly.json"))

@app.route("/api/countries")
def countries():
    return jsonify(_load("countries.json"))

@app.route("/api/countries-list")
def countries_list():
    return jsonify(_load("countries_list.json"))

@app.route("/api/country-monthly")
def country_monthly():
    return jsonify(_load("country_monthly.json"))

@app.route("/api/rfm")
def rfm():
    return jsonify(_load("rfm_segments.json"))

@app.route("/api/rfm-scatter")
def rfm_scatter():
    return jsonify(_load("rfm_scatter.json"))

@app.route("/api/products")
def products():
    return jsonify(_load("products.json"))

@app.route("/api/daily")
def daily():
    return jsonify(_load("daily.json"))

@app.route("/api/hourly")
def hourly():
    return jsonify(_load("hourly.json"))

@app.route("/api/heatmap")
def heatmap():
    return jsonify(_load("heatmap.json"))

if __name__ == "__main__":
    print(f"Serving data from: {DATA_DIR}")
    print("API running at http://localhost:5001")
    app.run(debug=True, port=5001)
