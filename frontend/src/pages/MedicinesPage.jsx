import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export default function MedicinesPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    supplier_name: '',
    purchase_price: 0,
    sale_price: 0,
    stock: 0,
    expiry_date: ''
  });

  async function load() {
    setError('');
    try {
      const data = await api.listMedicines();
      setItems(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.createMedicine({
        ...form,
        purchase_price: Number(form.purchase_price),
        sale_price: Number(form.sale_price),
        stock: Number(form.stock),
        expiry_date: form.expiry_date || null
      });
      setForm({ name: '', supplier_name: '', purchase_price: 0, sale_price: 0, stock: 0, expiry_date: '' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <h2>Cadastro de Medicamentos</h2>
      {error ? <p className="error">{error}</p> : null}

      <div className="card">
        <h3>Novo medicamento</h3>
        <form onSubmit={onSubmit}>
          <div className="row">
            <div className="col">
              <label>Nome</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="col">
              <label>Fornecedor</label>
              <input value={form.supplier_name} onChange={(e) => setForm({ ...form, supplier_name: e.target.value })} />
            </div>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <div className="col">
              <label>Preço compra</label>
              <input type="number" step="0.01" value={form.purchase_price} onChange={(e) => setForm({ ...form, purchase_price: e.target.value })} />
            </div>
            <div className="col">
              <label>Preço venda</label>
              <input type="number" step="0.01" value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} />
            </div>
            <div className="col">
              <label>Estoque</label>
              <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
            <div className="col">
              <label>Vencimento</label>
              <input type="date" value={form.expiry_date} onChange={(e) => setForm({ ...form, expiry_date: e.target.value })} />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button>Cadastrar</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h3>Estoque</h3>
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Fornecedor</th>
              <th>Compra</th>
              <th>Venda</th>
              <th>Estoque</th>
              <th>Vencimento</th>
            </tr>
          </thead>
          <tbody>
            {items.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.supplier_name}</td>
                <td>R$ {Number(m.purchase_price).toFixed(2)}</td>
                <td>R$ {Number(m.sale_price).toFixed(2)}</td>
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
