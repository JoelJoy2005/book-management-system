import React, { useState, useEffect } from 'react';

export default function AddBook({ baseUrl, user }) {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({ title: '', author: '', description: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchBooks();
  }, [user]);

  async function fetchBooks() {
    try {
      const url = user ? `${baseUrl}/books?userId=${user.id}` : `${baseUrl}/books`;
      const res = await fetch(url);
      const data = await res.json();
      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setMsg('Could not fetch books');
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    setMsg('');
    const user_id = user ? user.id : null;
    if (!user_id) {
      setMsg('Please login before adding a book.');
      return;
    }
    try {
      const payload = { user_id, ...form };
      const res = await fetch(`${baseUrl}/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setMsg('Book added');
        setForm({ title: '', author: '', description: '' });
        fetchBooks();
      } else {
        setMsg(data.error || 'Add failed');
      }
    } catch (err) {
      console.error(err);
      setMsg('Add failed');
    }
  }

  return (
    <div>
      <div className="card">
        <h2>Add Book</h2>
        <form onSubmit={handleAdd}>
          <input className="input" placeholder="Title" value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} />
          <input className="input" placeholder="Author" value={form.author}
            onChange={e => setForm({ ...form, author: e.target.value })} />
          <textarea className="input" placeholder="Description" value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })} />
          <button className="btn" type="submit">Add Book</button>
        </form>
        {msg && <div className="small" style={{ marginTop: 8 }}>{msg}</div>}
      </div>

      <div className="card">
        <h3>Books {user ? `(only ${user.name}'s)` : ''}</h3>
        {books.length === 0 && <div className="small">No books found.</div>}
        {books.map(b => (
          <div key={b.id} className="book">
            <div><strong>{b.title}</strong> — <span className="small">{b.author}</span></div>
            <div className="small">{b.description}</div>
            <div className="small">owner user_id: {b.user_id}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
