# Projet BI - E-commerce Online Retail Analytics

## Rattrapage MD5 - Business Intelligence & Stratégie Data

Système de Business Intelligence pour un retailer e-commerce en ligne, basé sur le dataset UCI Online Retail.

## Structure du projet

```
rattrappage BI/
├── analyse/                        # Documents stratégiques et plan projet
│   ├── analyse_strategique.docs      # Analyse de la situation, problématiques, insights
│   ├── plan_projet.docs              # Plan projet agile (Scrum adapté)
│   ├── documentation_technique.docs  # Architecture et justification technique
│   └── dimension_financiere.docs     # Budget, ROI, recommandations stratégiques
├── code/                           # Scripts et notebooks
│   ├── data_cleaning.py            # Pipeline de nettoyage + calcul RFM
│   └── prepare_json.py             # Pré-agrégation des données en JSON pour le frontend
├── dashboard/                      # Solution BI
│   ├── backend/                    # API Flask
│   │   ├── app.py                  # Serveur Flask (REST API)
│   │   └── requirements.txt
│   ├── frontend/                   # Application React + D3.js
│   │   ├── src/
│   │   │   ├── App.jsx             # Composant principal avec tabs et layout
│   │   │   ├── components/         # KPICards, Sidebar
│   │   │   ├── components/charts/  # 10 composants D3.js (WorldMap, RFM, etc.)
│   │   │   ├── hooks/useData.js    # Hook avec cache mémoire
│   │   │   └── styles/             # CSS dark theme
│   │   ├── package.json
│   │   └── vite.config.js          # Proxy API vers Flask
│   └── data/                       # JSON pré-agrégés
├── presentation/                   # Support de soutenance
│   └── soutenance.ppxt               # Slides de présentation (15 min)
├── data/                           # Données sources
│   ├── Online_Retail.xlsx          # Dataset brut (UCI)
│   ├── online_retail_clean.csv     # Données nettoyées
│   ├── rfm_segments.csv            # Segmentation RFM
│   └── data_quality_report.txt     # Rapport qualité des données
└── README.md
```

## Installation et exécution

### Prérequis
- Python 3.10+
- Node.js 18+
- npm

### 1. Nettoyage des données
```bash
pip3 install pandas openpyxl
python3 code/data_cleaning.py
python3 code/prepare_json.py
```

### 2. Lancer le backend Flask
```bash
pip3 install flask flask-cors
python3 dashboard/backend/app.py
```
L'API est disponible sur `http://localhost:5000`.

### 3. Lancer le frontend React
```bash
cd dashboard/frontend
npm install
npm run dev
```
Le dashboard s'ouvre sur `http://localhost:5173`.

## Architecture technique

```
┌──────────────────────────────────────────┐
│        React + D3.js (Frontend)          │
│  Vite dev server → localhost:5173        │
│  10 composants SVG D3, cache mémoire    │
└────────────────┬─────────────────────────┘
                 │ /api/* (proxy)
┌────────────────▼─────────────────────────┐
│         Flask (Backend API)              │
│  localhost:5000                           │
│  Sert les JSON pré-agrégés en mémoire   │
└────────────────┬─────────────────────────┘
                 │
┌────────────────▼─────────────────────────┐
│     Python (Data Pipeline)               │
│  Pandas: nettoyage, RFM, agrégation     │
│  → CSV + JSON                            │
└──────────────────────────────────────────┘
```

## Technologies

| Composant | Technologie |
|-----------|------------|
| Frontend | React 19 + Vite |
| Visualisation | D3.js v7 (SVG) |
| Cartographie | D3-geo + TopoJSON |
| Backend API | Flask + Flask-CORS |
| Data Pipeline | Python, Pandas, NumPy |

## Fonctionnalités du dashboard

- **KPIs** : CA, commandes, clients, panier moyen, produits
- **Ventes & Tendances** : Évolution mensuelle CA/commandes, croissance MoM
- **Carte & Géographie** : Carte choroplèthe mondiale, top pays, tableau détaillé
- **Segmentation RFM** : Donut chart, scatter plot interactif, statistiques
- **Analyse Produits** : Top 15 produits par CA
- **Analyse Temporelle** : Patterns jour/heure, heatmap d'activité
- **Filtres** : Sélection multi-pays avec mise à jour réactive
- **Tooltips** : Informations détaillées au survol sur tous les graphiques

## Dataset

- **Source** : [UCI Machine Learning Repository - Online Retail](https://archive.ics.uci.edu/ml/datasets/Online+Retail)
- **Volume** : 541 909 transactions → 392 692 après nettoyage
- **Période** : Décembre 2010 - Décembre 2011
- **Secteur** : E-commerce / Retail (cadeaux et décoration)
