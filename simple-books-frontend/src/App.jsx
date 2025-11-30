import React, { useState, useEffect } from 'react';
import Register from './pages/Register';
import Login from './pages/Login';
import AddBook from './pages/AddBook';

const BASE_URL = 'http://localhost:4000'; // change if backend runs elsewhere

export default function App() {
  // page: 'register' | 'login' | 'add'
  const [page, setPage] = useState('login');

  const [user, setUser] = useState(() => {
    const s = localStorage.getItem('sb_user');
    return s ? JSON.parse(s) : null;
  });

  useEffect(() => {
    // if no user, default to register or login
    if (!user) setPage('login');
  }, [user]);

  function onLogin(userObj) {
    setUser(userObj);
    localStorage.setItem('sb_user', JSON.stringify(userObj));
    setPage('add');
  }

  function onLogout() {
    setUser(null);
    localStorage.removeItem('sb_user');
    setPage('login');
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Simple Books (Split Pages)</h1>
          <div className="small">Backend: {BASE_URL}</div>
        </div>

        <nav className="nav">
          <button className={page === 'register' ? 'active' : ''} onClick={() => setPage('register')}>Register</button>
          <button className={page === 'login' ? 'active' : ''} onClick={() => setPage('login')}>Login</button>
          <button className={page === 'add' ? 'active' : ''} onClick={() => setPage('add')}>Add Book</button>
          {user && <button onClick={onLogout}>Logout</button>}
        </nav>
      </header>

      <main>
        {page === 'register' && <Register baseUrl={BASE_URL} onRegistered={() => setPage('login')} />}
        {page === 'login' && <Login baseUrl={BASE_URL} onLogin={onLogin} />}
        {page === 'add' && <AddBook baseUrl={BASE_URL} user={user} />}
      </main>
    </div>
  );
}
