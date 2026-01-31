export default function KPICards({ data }) {
  if (!data) return null;
  const cards = [
    { label: "Chiffre d'affaires", value: `£${data.total_revenue.toLocaleString('fr-FR', { maximumFractionDigits: 0 })}` },
    { label: "Commandes", value: data.total_orders.toLocaleString('fr-FR') },
    { label: "Clients uniques", value: data.total_customers.toLocaleString('fr-FR') },
    { label: "Panier moyen", value: `£${data.avg_basket.toFixed(2)}` },
    { label: "Produits", value: data.total_products.toLocaleString('fr-FR') },
  ];

  return (
    <div className="kpi-row">
      {cards.map(c => (
        <div key={c.label} className="kpi-card">
          <div className="kpi-label">{c.label}</div>
          <div className="kpi-value">{c.value}</div>
        </div>
      ))}
    </div>
  );
}
