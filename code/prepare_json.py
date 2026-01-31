"""
Prépare les données nettoyées en fichiers JSON optimisés pour le dashboard D3.js.
Pré-agrège les données côté Python pour minimiser le traitement côté navigateur.
"""

import pandas as pd
import json
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
OUT_DIR = os.path.join(BASE_DIR, "dashboard", "data")
os.makedirs(OUT_DIR, exist_ok=True)

df = pd.read_csv(os.path.join(DATA_DIR, "online_retail_clean.csv"), parse_dates=["InvoiceDate"])
rfm = pd.read_csv(os.path.join(DATA_DIR, "rfm_segments.csv"))

# --- ISO country codes for the map ---
COUNTRY_CODES = {
    "United Kingdom": "GBR", "France": "FRA", "Germany": "DEU", "Spain": "ESP",
    "Netherlands": "NLD", "Belgium": "BEL", "Switzerland": "CHE", "Portugal": "PRT",
    "Australia": "AUS", "Norway": "NOR", "Italy": "ITA", "Channel Islands": "GBR",
    "Finland": "FIN", "Cyprus": "CYP", "Sweden": "SWE", "Austria": "AUT",
    "Denmark": "DNK", "Japan": "JPN", "Poland": "POL", "Israel": "ISR",
    "Singapore": "SGP", "Iceland": "ISL", "Canada": "CAN", "Greece": "GRC",
    "Malta": "MLT", "United Arab Emirates": "ARE", "European Community": "EUR",
    "Lebanon": "LBN", "Lithuania": "LTU", "Brazil": "BRA", "Czech Republic": "CZE",
    "Bahrain": "BHR", "Saudi Arabia": "SAU", "RSA": "ZAF", "Nigeria": "NGA",
    "USA": "USA", "Unspecified": None, "EIRE": "IRL"
}

print("Preparing JSON data files...")

# 1. KPIs summary
kpis = {
    "total_revenue": round(df["TotalAmount"].sum(), 2),
    "total_orders": int(df["InvoiceNo"].nunique()),
    "total_customers": int(df["CustomerID"].nunique()),
    "avg_basket": round(df["TotalAmount"].sum() / df["InvoiceNo"].nunique(), 2),
    "total_products": int(df["StockCode"].nunique()),
    "period_start": str(df["InvoiceDate"].min().date()),
    "period_end": str(df["InvoiceDate"].max().date()),
}
with open(os.path.join(OUT_DIR, "kpis.json"), "w") as f:
    json.dump(kpis, f)
print("  kpis.json")

# 2. Monthly revenue
monthly = df.groupby("YearMonth").agg(
    revenue=("TotalAmount", "sum"),
    orders=("InvoiceNo", "nunique"),
    customers=("CustomerID", "nunique")
).reset_index().sort_values("YearMonth")
monthly["revenue"] = monthly["revenue"].round(2)
monthly["growth"] = (monthly["revenue"].pct_change() * 100).round(1)
monthly.to_json(os.path.join(OUT_DIR, "monthly.json"), orient="records")
print("  monthly.json")

# 3. Country data (with ISO codes for map)
country = df.groupby("Country").agg(
    revenue=("TotalAmount", "sum"),
    orders=("InvoiceNo", "nunique"),
    customers=("CustomerID", "nunique")
).reset_index().sort_values("revenue", ascending=False)
country["revenue"] = country["revenue"].round(2)
country["avg_order"] = (country["revenue"] / country["orders"]).round(2)
country["iso"] = country["Country"].map(COUNTRY_CODES)
country.to_json(os.path.join(OUT_DIR, "countries.json"), orient="records")
print("  countries.json")

# 4. RFM segments
seg = rfm.groupby("Segment").agg(
    clients=("Monetary", "count"),
    recency_avg=("Recency", "mean"),
    frequency_avg=("Frequency", "mean"),
    monetary_avg=("Monetary", "mean"),
    monetary_total=("Monetary", "sum")
).round(1).reset_index()
seg.to_json(os.path.join(OUT_DIR, "rfm_segments.json"), orient="records")

# Also export individual RFM points (sampled for perf if large)
rfm_sample = rfm[["Recency", "Frequency", "Monetary", "Segment"]].copy()
if len(rfm_sample) > 2000:
    rfm_sample = rfm_sample.sample(2000, random_state=42)
rfm_sample["Monetary"] = rfm_sample["Monetary"].round(2)
rfm_sample.to_json(os.path.join(OUT_DIR, "rfm_scatter.json"), orient="records")
print("  rfm_segments.json, rfm_scatter.json")

# 5. Top products
products = df.groupby(["StockCode", "Description"]).agg(
    revenue=("TotalAmount", "sum"),
    quantity=("Quantity", "sum"),
    orders=("InvoiceNo", "nunique")
).reset_index().sort_values("revenue", ascending=False).head(20)
products["revenue"] = products["revenue"].round(2)
products.to_json(os.path.join(OUT_DIR, "products.json"), orient="records")
print("  products.json")

# 6. Temporal patterns
dow_names = {0: "Lun", 1: "Mar", 2: "Mer", 3: "Jeu", 4: "Ven", 5: "Sam", 6: "Dim"}
dow = df.groupby("DayOfWeek")["TotalAmount"].sum().round(2).reset_index()
dow["day"] = dow["DayOfWeek"].map(dow_names)
dow.to_json(os.path.join(OUT_DIR, "daily.json"), orient="records")

hour = df.groupby("Hour")["TotalAmount"].sum().round(2).reset_index()
hour.to_json(os.path.join(OUT_DIR, "hourly.json"), orient="records")

heatmap = df.groupby(["DayOfWeek", "Hour"])["TotalAmount"].sum().round(2).reset_index()
heatmap["day"] = heatmap["DayOfWeek"].map(dow_names)
heatmap.to_json(os.path.join(OUT_DIR, "heatmap.json"), orient="records")
print("  daily.json, hourly.json, heatmap.json")

# 7. Per-country monthly breakdown (for filtered views)
country_monthly = df.groupby(["Country", "YearMonth"]).agg(
    revenue=("TotalAmount", "sum"),
    orders=("InvoiceNo", "nunique"),
    customers=("CustomerID", "nunique")
).reset_index().sort_values(["Country", "YearMonth"])
country_monthly["revenue"] = country_monthly["revenue"].round(2)
country_monthly.to_json(os.path.join(OUT_DIR, "country_monthly.json"), orient="records")
print("  country_monthly.json")

# 8. Countries list for filters
countries_list = sorted(df["Country"].unique().tolist())
with open(os.path.join(OUT_DIR, "countries_list.json"), "w") as f:
    json.dump(countries_list, f)
print("  countries_list.json")

print("\nDone! All JSON files written to dashboard/data/")
