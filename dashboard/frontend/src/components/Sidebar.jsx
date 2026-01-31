import { useData } from '../hooks/useData';

export default function Sidebar({ selectedCountries, setSelectedCountries }) {
  const { data: countries } = useData('countries-list');

  const handleChange = (e) => {
    const opts = Array.from(e.target.selectedOptions, o => o.value);
    setSelectedCountries(opts);
  };

  return (
    <aside className="sidebar">
      <h2>BI Dashboard</h2>
      <p className="subtitle">Online Retail Analytics</p>

      <label>Pays</label>
      <select multiple value={selectedCountries} onChange={handleChange}>
        {countries && countries.map(c => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <p className="hint">Cmd+clic pour sélection multiple. Vide = tous.</p>
    </aside>
  );
}
