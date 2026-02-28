import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function PurchasesPage() {
  const [medicines, setMedicines] = useState([]);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [dailySummary, setDailySummary] = useState(null);
  const [cart, setCart] = useState([]);
  const [form, setForm] = useState({ medicine_id: '', quantity: 1, unit_price: 0, document: null });

  useEffect(() => {
    api.listMedicines().then(setMedicines).catch((e) => setError(e));
  }, []);

  function selectedMedicine() {
    return medicines.find((m) => m.id === form.medicine_id) || null;
  }

  function total() {
    const qty = Number(form.quantity || 0);
    const price = Number(form.unit_price || 0);
    return qty * price;
  }

  function cartTotal() {
    return cart.reduce((acc, it) => acc + it.quantity * it.unit_price, 0);
  }

  async function loadDailySummary() {
    const now = new Date();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    const summary = await api.reportSummary(start.toISOString(), end.toISOString());
    setDailySummary(summary);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setMessage('');
    setReceipt(null);
    try {
      const fd = new FormData();
      fd.set('medicine_id', form.medicine_id);
      fd.set('quantity', String(form.quantity));
      fd.set('unit_price', String(form.unit_price));
      if (form.document) fd.set('document', form.document);
      const result = await api.createPurchase(fd);
      setMessage('Compra registrada e estoque atualizado.');
      setReceipt({ type: 'purchase', result });
      await loadDailySummary();
    } catch (err) {
      setError(err);
    }
  }

  function addToCart() {
    setError(null);
    setMessage('');
    setReceipt(null);

    if (!form.medicine_id) {
      setError(new Error('Selecione um medicamento'));
      return;
    }
    const qty = Number(form.quantity || 0);
    const price = Number(form.unit_price || 0);
    if (!Number.isFinite(qty) || qty <= 0) {
      setError(new Error('Quantidade inválida'));
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError(new Error('Preço unitário inválido'));
      return;
    }

    const med = selectedMedicine();
    setCart((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        medicine_id: form.medicine_id,
        medicine_name: med?.name || 'Medicamento',
        quantity: qty,
        unit_price: price
      }
    ]);
  }

  async function finalizeCart() {
    setError(null);
    setMessage('');
    setReceipt(null);

    if (cart.length === 0) {
      setError(new Error('Carrinho vazio'));
      return;
    }

    try {
      const payload = cart.map((it) => ({
        medicine_id: it.medicine_id,
        quantity: it.quantity,
        unit_price: it.unit_price
      }));

      const result = await api.createPurchaseBatch(payload);
      setMessage('Compra do carrinho registrada e estoque atualizado.');
      setReceipt({ type: 'purchase-batch', result, at: new Date().toISOString() });
      setCart([]);
      await loadDailySummary();
    } catch (err) {
      setError(err);
    }
  }

  function renderDetails() {
    if (!error || !error.details) return null;
    return (
      <div className="card" style={{ borderColor: '#fecaca' }}>
        <strong className="error">Detalhes da validação</strong>
        <ul>
          {error.details.map((d, idx) => (
            <li key={idx} className="muted">{d.path}: {d.msg}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <h2>Registrar Compra</h2>
      {error ? <p className="error">{error.message || String(error)}</p> : null}
      {renderDetails()}
      {message ? <p>{message}</p> : null}

      <div className="card">
        <form onSubmit={onSubmit}>
          <div className="row">
            <div className="col">
              <label>Medicamento</label>
              <select
                value={form.medicine_id}
                onChange={(e) => {
                  const medicine_id = e.target.value;
                  const med = medicines.find((m) => m.id === medicine_id);
                  const unit_price = med ? Number(med.purchase_price) : form.unit_price;
                  setForm({ ...form, medicine_id, unit_price });
                }}
              >
                <option value="">Selecione...</option>
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
              {selectedMedicine() ? (
                <div className="muted" style={{ marginTop: 6 }}>
                  Preço de compra cadastrado: {brl.format(Number(selectedMedicine().purchase_price))}
                </div>
              ) : null}
            </div>
            <div className="col">
              <label>Quantidade</label>
              <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
            </div>
            <div className="col">
              <label>Preço unitário</label>
              <input type="number" step="0.01" value={form.unit_price} onChange={(e) => setForm({ ...form, unit_price: Number(e.target.value) })} />
            </div>
            <div className="col">
              <label>Total</label>
              <input value={brl.format(total())} readOnly />
            </div>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <div className="col">
              <label>Documento (opcional)</label>
              <input type="file" onChange={(e) => setForm({ ...form, document: e.target.files?.[0] || null })} />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="secondary" onClick={addToCart}>Adicionar ao carrinho</button>
              <button>Registrar compra (unitária)</button>
            </div>
          </div>
        </form>
      </div>

      <div className="card">
        <h3>Carrinho de compra</h3>
        {cart.length === 0 ? (
          <p className="muted">Nenhum item no carrinho.</p>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>Medicamento</th>
                  <th>Qtd</th>
                  <th>Preço</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cart.map((it) => (
                  <tr key={it.id}>
                    <td>{it.medicine_name}</td>
                    <td>{it.quantity}</td>
                    <td>{brl.format(it.unit_price)}</td>
                    <td>{brl.format(it.quantity * it.unit_price)}</td>
                    <td>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => setCart((prev) => prev.filter((x) => x.id !== it.id))}
                      >
                        Remover
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong>Total do carrinho:</strong> {brl.format(cartTotal())}
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="secondary" onClick={() => setCart([])}>Limpar</button>
                <button type="button" onClick={finalizeCart}>Finalizar compra</button>
              </div>
            </div>
          </>
        )}
      </div>

      {receipt ? (
        <div className="card">
          <h3>Nota da compra</h3>
          {receipt.type === 'purchase' ? (
            <>
              <div className="muted">ID: {receipt.result.purchase.id}</div>
              <div className="muted">Data: {new Date(receipt.result.purchase.purchased_at).toLocaleString('pt-BR')}</div>
              <div style={{ marginTop: 8 }}>
                <strong>Medicamento:</strong> {receipt.result.medicine.name}
              </div>
              <div><strong>Quantidade:</strong> {receipt.result.purchase.quantity}</div>
              <div><strong>Preço unitário:</strong> {brl.format(Number(receipt.result.purchase.unit_price))}</div>
              <div><strong>Total:</strong> {brl.format(Number(receipt.result.purchase.total_cost))}</div>
            </>
          ) : (
            <>
              <div className="muted">Data: {new Date(receipt.at).toLocaleString('pt-BR')}</div>
              <div style={{ marginTop: 8 }}>
                <strong>Itens:</strong> {receipt.result.items.length}
              </div>
              <div><strong>Total:</strong> {brl.format(Number(receipt.result.totals.total_cost))}</div>
              <table style={{ marginTop: 12 }}>
                <thead>
                  <tr>
                    <th>Medicamento</th>
                    <th>Qtd</th>
                    <th>Preço</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {receipt.result.items.map((it) => (
                    <tr key={it.purchase.id}>
                      <td>{it.medicine.name}</td>
                      <td>{it.purchase.quantity}</td>
                      <td>{brl.format(Number(it.purchase.unit_price))}</td>
                      <td>{brl.format(Number(it.purchase.total_cost))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      ) : null}

      {dailySummary ? (
        <div className="card">
          <h3>Resumo do dia (compras e vendas)</h3>
          <div>
            <strong>Comprado (custo):</strong> {brl.format(Number(dailySummary.totals.totalCost))}
          </div>
          <div>
            <strong>Vendido (receita):</strong> {brl.format(Number(dailySummary.totals.totalRevenue))}
          </div>
          <div>
            <strong>Lucro:</strong> {brl.format(Number(dailySummary.totals.profit))}
          </div>
          <div className="muted">Margem: {(Number(dailySummary.totals.margin) * 100).toFixed(1)}%</div>
        </div>
      ) : null}
    </div>
  );
}
