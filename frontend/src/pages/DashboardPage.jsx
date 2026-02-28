import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export default function DashboardPage() {
  const [medicines, setMedicines] = useState([]);
  const [expiry, setExpiry] = useState({ days: 30, items: [] });
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    async function load() {
      setError('');
      try {
        const [m, e, s] = await Promise.all([api.listMedicines(), api.nearExpiry(30), api.reportSummary()]);
        if (!alive) return;
        setMedicines(m);
        setExpiry(e);
        setSummary(s);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <h2>Dashboard</h2>
      {error ? <div className="card"><p className="error">{error}</p></div> : null}

      <div className="row">
        <div className="card col">
          <h3>Estoque</h3>
          <p className="muted">Total de itens cadastrados: {medicines.length}</p>
          <p><strong>Unidades em estoque:</strong> {medicines.reduce((acc, m) => acc + Number(m.stock || 0), 0)}</p>
        </div>
        <div className="card col">
          <h3>Relatório</h3>
          {summary ? (
            <>
              <p><strong>Custo:</strong> R$ {summary.totals.totalCost.toFixed(2)}</p>
              <p><strong>Receita:</strong> R$ {summary.totals.totalRevenue.toFixed(2)}</p>
              <p><strong>Lucro:</strong> R$ {summary.totals.profit.toFixed(2)}</p>
              <p><strong>Margem:</strong> {(summary.totals.margin * 100).toFixed(1)}%</p>
            </>
          ) : (
            <p className="muted">Carregando...</p>
          )}
        </div>
        <div className="card col">
          <h3>Alertas de Vencimento</h3>
          <p className="muted">Próximos {expiry.days} dias</p>
          <p><strong>Itens:</strong> {expiry.items.length}</p>
          {expiry.items.slice(0, 3).map((m) => (
            <div key={m.id} className="muted">{m.name} — vence em {m.expiry_date || 'n/a'}</div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Estoque (detalhado)</h3>
        <table>
          <thead>
            <tr>
              <th>Medicamento</th>
              <th>Fornecedor</th>
              <th>Estoque</th>
              <th>Vencimento</th>
            </tr>
          </thead>
          <tbody>
            {medicines.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.supplier_name}</td>
                <td>{m.stock}</td>
                <td>{m.expiry_date || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
