import { useState, useMemo } from 'react';
import { useData } from './hooks/useData';
import Sidebar from './components/Sidebar';
import KPICards from './components/KPICards';
import RevenueChart from './components/charts/RevenueChart';
import GrowthChart from './components/charts/GrowthChart';
import WorldMap from './components/charts/WorldMap';
import CountryBar from './components/charts/CountryBar';
import RFMPie from './components/charts/RFMPie';
import RFMScatter from './components/charts/RFMScatter';
import ProductsBar from './components/charts/ProductsBar';
import DayOfWeekChart from './components/charts/DayOfWeekChart';
import HourlyChart from './components/charts/HourlyChart';
import Heatmap from './components/charts/Heatmap';
import './styles/dashboard.css';

const TABS = [
  { id: 'sales', label: 'Ventes & Tendances', icon: '📈' },
  { id: 'geo', label: 'Carte & Géographie', icon: '🌍' },
  { id: 'rfm', label: 'Segmentation RFM', icon: '👥' },
  { id: 'products', label: 'Analyse Produits', icon: '📦' },
  { id: 'temporal', label: 'Analyse Temporelle', icon: '⏰' },
];

function Loading() {
  return <div className="loading"><div className="spinner" />Chargement...</div>;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('sales');
  const [selectedCountries, setSelectedCountries] = useState([]);

  const { data: kpis, loading: kL } = useData('kpis');
  const { data: monthly } = useData('monthly');
  const { data: countries } = useData('countries');
  const { data: countryMonthly } = useData('country-monthly');
  const { data: rfmSegments } = useData('rfm');
  const { data: rfmScatter } = useData('rfm-scatter');
  const { data: products } = useData('products');
  const { data: daily } = useData('daily');
  const { data: hourly } = useData('hourly');
  const { data: heatmap } = useData('heatmap');

  const filteredCountries = useMemo(() => {
    if (!countries) return null;
    if (!selectedCountries.length) return countries;
    return countries.filter(d => selectedCountries.includes(d.Country));
  }, [countries, selectedCountries]);

  const filteredMonthly = useMemo(() => {
    if (!countryMonthly || !selectedCountries.length) return monthly;
    const byMonth = {};
    countryMonthly
      .filter(d => selectedCountries.includes(d.Country))
      .forEach(d => {
        if (!byMonth[d.YearMonth]) byMonth[d.YearMonth] = { YearMonth: d.YearMonth, revenue: 0, orders: 0, customers: 0 };
        byMonth[d.YearMonth].revenue += d.revenue;
        byMonth[d.YearMonth].orders += d.orders;
        byMonth[d.YearMonth].customers += d.customers;
      });
    const arr = Object.values(byMonth).sort((a, b) => a.YearMonth.localeCompare(b.YearMonth));
    arr.forEach((d, i) => {
      d.growth = i > 0 ? +((d.revenue / arr[i - 1].revenue - 1) * 100).toFixed(1) : null;
    });
    return arr;
  }, [monthly, countryMonthly, selectedCountries]);

  return (
    <div className="app">
      <Sidebar selectedCountries={selectedCountries} setSelectedCountries={setSelectedCountries} />
      <main className="main">
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Dashboard BI — Online Retail Analytics</h1>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
          Analyse des performances commerciales · UCI Online Retail Dataset
          {selectedCountries.length > 0 && <span style={{ color: 'var(--accent)' }}> · Filtre: {selectedCountries.join(', ')}</span>}
        </p>

        {kL ? <Loading /> : <KPICards data={kpis} />}

        <div className="tabs">
          {TABS.map(t => (
            <button key={t.id} className={`tab-btn ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'sales' && (
          <>
            <div className="chart-card">
              <h3>Évolution du chiffre d'affaires & commandes</h3>
              {filteredMonthly ? <RevenueChart data={filteredMonthly} /> : <Loading />}
            </div>
            <div className="chart-card">
              <h3>Croissance mensuelle (%)</h3>
              {filteredMonthly ? <GrowthChart data={filteredMonthly} /> : <Loading />}
            </div>
          </>
        )}

        {activeTab === 'geo' && (
          <>
            <div className="chart-card">
              <h3>Carte mondiale du chiffre d'affaires</h3>
              {filteredCountries ? <WorldMap data={filteredCountries} /> : <Loading />}
            </div>
            <div className="chart-row">
              <div className="chart-card">
                <h3>Top 15 pays par CA</h3>
                {filteredCountries ? <CountryBar data={filteredCountries} /> : <Loading />}
              </div>
              <div className="chart-card">
                <h3>Détail par pays</h3>
                {filteredCountries && (
                  <div style={{ maxHeight: 420, overflowY: 'auto' }}>
                    <table className="data-table">
                      <thead>
                        <tr><th>Pays</th><th>CA (£)</th><th>Commandes</th><th>Clients</th><th>CA/Cmd</th></tr>
                      </thead>
                      <tbody>
                        {filteredCountries.map(d => (
                          <tr key={d.Country}>
                            <td>{d.Country}</td>
                            <td>£{d.revenue.toLocaleString()}</td>
                            <td>{d.orders.toLocaleString()}</td>
                            <td>{d.customers}</td>
                            <td>£{d.avg_order}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'rfm' && (
          <>
            <div className="chart-row">
              <div className="chart-card">
                <h3>Répartition des segments clients</h3>
                {rfmSegments ? <RFMPie data={rfmSegments} /> : <Loading />}
              </div>
              <div className="chart-card">
                <h3>Statistiques par segment</h3>
                {rfmSegments && (
                  <table className="data-table">
                    <thead>
                      <tr><th>Segment</th><th>Clients</th><th>Récence moy.</th><th>Fréq. moy.</th><th>CA moyen</th><th>CA total</th></tr>
                    </thead>
                    <tbody>
                      {rfmSegments.map(d => (
                        <tr key={d.Segment}>
                          <td><strong>{d.Segment}</strong></td>
                          <td>{d.clients}</td>
                          <td>{d.recency_avg}j</td>
                          <td>{d.frequency_avg}</td>
                          <td>£{d.monetary_avg.toLocaleString()}</td>
                          <td>£{d.monetary_total.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
            <div className="chart-card">
              <h3>Carte RFM — Récence vs Valeur monétaire (taille = Fréquence)</h3>
              {rfmScatter ? <RFMScatter data={rfmScatter} /> : <Loading />}
            </div>
          </>
        )}

        {activeTab === 'products' && (
          <div className="chart-card">
            <h3>Top 15 produits par chiffre d'affaires</h3>
            {products ? <ProductsBar data={products} /> : <Loading />}
          </div>
        )}

        {activeTab === 'temporal' && (
          <>
            <div className="chart-row">
              <div className="chart-card">
                <h3>CA par jour de la semaine</h3>
                {daily ? <DayOfWeekChart data={daily} /> : <Loading />}
              </div>
              <div className="chart-card">
                <h3>CA par heure de la journée</h3>
                {hourly ? <HourlyChart data={hourly} /> : <Loading />}
              </div>
            </div>
            <div className="chart-card">
              <h3>Heatmap — Activité par jour et heure</h3>
              {heatmap ? <Heatmap data={heatmap} /> : <Loading />}
            </div>
          </>
        )}

        <div className="footer">
          Dashboard BI — Projet Rattrapage MD5 · Données: UCI Online Retail Dataset · React + D3.js + Flask
        </div>
      </main>
    </div>
  );
}
