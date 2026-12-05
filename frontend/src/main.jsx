import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { sessionExpired, sessionKey } from './api/client';
import Auth from './pages/Auth';
import Directory from './pages/Directory';
import EmployeePage from './pages/EmployeePage';
import './style.css';

function App() {
  const [token, setToken] = useState(() => localStorage.getItem(sessionKey));
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    function synchronize(event) {
      if (event.type === 'storage' && event.key !== sessionKey && event.key !== null) return;
      setExpired(event.type === sessionExpired);
      setToken(localStorage.getItem(sessionKey));
    }
    window.addEventListener('storage', synchronize);
    window.addEventListener(sessionExpired, synchronize);
    return () => {
      window.removeEventListener('storage', synchronize);
      window.removeEventListener(sessionExpired, synchronize);
    };
  }, []);

  function login(value) {
    localStorage.setItem(sessionKey, value);
    setExpired(false);
    setToken(value);
  }

  function logout() {
    localStorage.removeItem(sessionKey);
    setExpired(false);
    setToken(null);
  }

  return <>
    <a href="#content" className="skip-link">Skip to content</a>
    <header className="topbar">
      <div className="nav-inner">
        <Link className="brand" to={token ? '/employees' : '/login'}>
          <span className="brand-mark" aria-hidden="true">ED</span> Employee Directory
        </Link>
        <nav aria-label="Main navigation">
          {token ? <><Link to="/employees">Employees</Link><button className="nav-button" onClick={logout}>Log out</button></>
            : <><Link to="/login">Log in</Link><Link to="/signup">Sign up</Link></>}
        </nav>
      </div>
    </header>
    <main id="content" tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Navigate to={token ? '/employees' : '/login'} replace />} />
        <Route path="/login" element={token ? <Navigate to="/employees" replace /> : <Auth key="login" expired={expired} onLogin={login} />} />
        <Route path="/signup" element={token ? <Navigate to="/employees" replace /> : <Auth key="signup" signup />} />
        <Route element={token ? <Outlet key={token} /> : <Navigate to="/login" replace />}>
          <Route path="/employees" element={<Directory />} />
          <Route path="/employees/add" element={<EmployeePage mode="add" />} />
          <Route path="/employees/:id" element={<EmployeePage mode="view" />} />
          <Route path="/employees/:id/edit" element={<EmployeePage mode="edit" />} />
        </Route>
        <Route path="*" element={<section className="panel"><h1>Page not found</h1><Link to="/">Return home</Link></section>} />
      </Routes>
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
