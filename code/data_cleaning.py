"""
Script de nettoyage et préparation des données - Online Retail Dataset (UCI)
Projet BI Rattrapage MD5
"""

import pandas as pd
import numpy as np
import os

# Chemins
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
INPUT_FILE = os.path.join(DATA_DIR, "Online_Retail.xlsx")
OUTPUT_FILE = os.path.join(DATA_DIR, "online_retail_clean.csv")
REPORT_FILE = os.path.join(DATA_DIR, "data_quality_report.txt")


def load_data(path):
    """Charge le dataset brut."""
    df = pd.read_excel(path, engine="openpyxl")
    return df


def generate_quality_report(df, label=""):
    """Génère un rapport de qualité des données."""
    lines = [f"=== Rapport de qualité des données {label} ===\n"]
    lines.append(f"Nombre de lignes : {len(df)}")
    lines.append(f"Nombre de colonnes : {df.shape[1]}")
    lines.append(f"\nColonnes : {list(df.columns)}")
    lines.append(f"\nTypes :\n{df.dtypes.to_string()}")
    lines.append(f"\nValeurs manquantes :\n{df.isnull().sum().to_string()}")
    lines.append(f"\nPourcentage manquant :\n{(df.isnull().mean()*100).round(2).to_string()}")
    lines.append(f"\nDoublons : {df.duplicated().sum()}")
    lines.append(f"\nStatistiques descriptives :\n{df.describe().to_string()}")
    if "Country" in df.columns:
        lines.append(f"\nPays (top 10) :\n{df['Country'].value_counts().head(10).to_string()}")
    return "\n".join(lines)


def clean_data(df):
    """Nettoie le dataset."""
    print(f"Lignes initiales : {len(df)}")

    # 1. Supprimer les lignes sans CustomerID
    df = df.dropna(subset=["CustomerID"])
    print(f"Après suppression CustomerID null : {len(df)}")

    # 2. Convertir CustomerID en int
    df["CustomerID"] = df["CustomerID"].astype(int)

    # 3. Supprimer les doublons
    df = df.drop_duplicates()
    print(f"Après suppression doublons : {len(df)}")

    # 4. Supprimer les annulations (InvoiceNo commençant par C) et quantités négatives
    df = df[~df["InvoiceNo"].astype(str).str.startswith("C")]
    df = df[df["Quantity"] > 0]
    df = df[df["UnitPrice"] > 0]
    print(f"Après suppression annulations/négatifs : {len(df)}")

    # 5. Calculer le montant total par ligne
    df["TotalAmount"] = df["Quantity"] * df["UnitPrice"]

    # 6. Extraire des features temporelles
    df["InvoiceDate"] = pd.to_datetime(df["InvoiceDate"])
    df["Year"] = df["InvoiceDate"].dt.year
    df["Month"] = df["InvoiceDate"].dt.month
    df["DayOfWeek"] = df["InvoiceDate"].dt.dayofweek
    df["Hour"] = df["InvoiceDate"].dt.hour
    df["YearMonth"] = df["InvoiceDate"].dt.to_period("M").astype(str)

    # 7. Nettoyer les descriptions
    df["Description"] = df["Description"].fillna("Unknown").str.strip().str.upper()

    print(f"Lignes finales : {len(df)}")
    return df


def compute_rfm(df):
    """Calcule les métriques RFM (Recency, Frequency, Monetary) par client."""
    snapshot_date = df["InvoiceDate"].max() + pd.Timedelta(days=1)

    rfm = df.groupby("CustomerID").agg({
        "InvoiceDate": lambda x: (snapshot_date - x.max()).days,
        "InvoiceNo": "nunique",
        "TotalAmount": "sum"
    }).rename(columns={
        "InvoiceDate": "Recency",
        "InvoiceNo": "Frequency",
        "TotalAmount": "Monetary"
    })

    # Scoring RFM (quartiles)
    for col in ["Recency", "Frequency", "Monetary"]:
        if col == "Recency":
            rfm[f"{col}_Score"] = pd.qcut(rfm[col], 4, labels=[4, 3, 2, 1]).astype(int)
        else:
            rfm[f"{col}_Score"] = pd.qcut(rfm[col].rank(method="first"), 4, labels=[1, 2, 3, 4]).astype(int)

    rfm["RFM_Score"] = rfm["Recency_Score"] + rfm["Frequency_Score"] + rfm["Monetary_Score"]

    # Segmentation
    def segment(row):
        if row["RFM_Score"] >= 10:
            return "Champions"
        elif row["RFM_Score"] >= 8:
            return "Clients fidèles"
        elif row["RFM_Score"] >= 6:
            return "Potentiels"
        elif row["RFM_Score"] >= 4:
            return "À risque"
        else:
            return "Perdus"

    rfm["Segment"] = rfm.apply(segment, axis=1)
    return rfm


def main():
    print("Chargement des données...")
    df_raw = load_data(INPUT_FILE)

    # Rapport qualité avant nettoyage
    report_before = generate_quality_report(df_raw, "(AVANT nettoyage)")

    print("\nNettoyage des données...")
    df_clean = clean_data(df_raw)

    # Rapport qualité après nettoyage
    report_after = generate_quality_report(df_clean, "(APRÈS nettoyage)")

    # Sauvegarder le rapport
    with open(REPORT_FILE, "w", encoding="utf-8") as f:
        f.write(report_before + "\n\n" + "=" * 80 + "\n\n" + report_after)
    print(f"\nRapport de qualité sauvegardé : {REPORT_FILE}")

    # Calcul RFM
    print("\nCalcul RFM...")
    rfm = compute_rfm(df_clean)
    rfm.to_csv(os.path.join(DATA_DIR, "rfm_segments.csv"))
    print(f"Segments RFM :\n{rfm['Segment'].value_counts()}")

    # Sauvegarder les données nettoyées
    df_clean.to_csv(OUTPUT_FILE, index=False)
    print(f"\nDonnées nettoyées sauvegardées : {OUTPUT_FILE}")

    return df_clean, rfm


if __name__ == "__main__":
    main()
