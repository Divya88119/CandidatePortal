import React, { useState } from 'react';
import './AdminAddLoginForm.css';

function AdminAddLoginForm({ adminEmail }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const response = await fetch('http://localhost:5080/api/auth/add-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Email': adminEmail,
        },
        body: JSON.stringify({ email, password, isAdmin }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setMessage(data.message);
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
    <form className="profile-form" onSubmit={handleSubmit} style={{marginTop: '2rem'}}>
      <h2>Add Login Detail (Admin Only)</h2>
      <label>Email:</label>
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
      <label>Password:</label>
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
      <label>
        <input type="checkbox" checked={isAdmin} onChange={e => setIsAdmin(e.target.checked)} />
        {' '}Is Admin
      </label>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}
      <button type="submit">Add Login</button>
    </form>
  );
}

export default AdminAddLoginForm;
