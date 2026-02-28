import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { clearToken } from '../lib/auth.js';

export function Layout() {
  const navigate = useNavigate();

  function logout() {
    clearToken();
    navigate('/login');
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <div>
            <strong>Redução de Custos</strong> <span className="muted">Farmácia</span>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Link to="/">Dashboard</Link>
            <Link to="/medicines">Medicamentos</Link>
            <Link to="/purchases">Compras</Link>
            <Link to="/sales">Vendas</Link>
            <button className="secondary" onClick={logout}>Sair</button>
          </div>
        </div>
      </div>
      <div className="container">
        <Outlet />
      </div>
    </>
  );
}
