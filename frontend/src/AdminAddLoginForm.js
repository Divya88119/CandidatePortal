import React, { useState } from 'react';
import './AdminAddLoginForm.css';

export default function AdminAddLoginForm({ adminEmail, onDone }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin]   = useState(false);
  const [message, setMessage]   = useState('');
  const [error, setError]       = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const response = await fetch(
        'http://localhost:5080/api/auth/add-login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Admin-Email': adminEmail
          },
          body: JSON.stringify({ email, password, isAdmin })
        }
      );
      const data = await response.json();

      if (response.ok && data.success) {
        setMessage(data.message);
        setTimeout(() => setMessage(''), 3000);  // auto-dismiss after 3s
        setEmail('');
        setPassword('');
        setIsAdmin(false);
      } else {
        setError(data.message || 'Failed to add login.');
      }
    } catch {
      setError('Unable to connect to server.');
    }
  };

  return (
    <div className="admin-card">
      <header className="card-header">
        <h2>Add Login Detail</h2>
        <p className="subtitle">Only admins can create new users</p>
      </header>

      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="new-email">Email</label>
          <input
            id="new-email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="user@example.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="new-password">Password</label>
          <input
            id="new-password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="********"
            required
          />
        </div>

        <div className="form-group checkbox-group">
          <input
            id="is-admin"
            type="checkbox"
            checked={isAdmin}
            onChange={e => setIsAdmin(e.target.checked)}
          />
          <label htmlFor="is-admin">Grant admin privileges</label>
        </div>

        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Add Login
          </button>
          {onDone && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onDone}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}