//import { useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import './LoginPage.css';


function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  //const navigate = useNavigate();

  


    const handleSubmit = async (e) => {
      e.preventDefault();
      setError('');
      if (email && password) {
        try {
          const response = await fetch('http://localhost:5080/api/auth/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });
          let data;
          try {
            data = await response.json();
          } catch {
            setError('Server returned an invalid response.');
            return;
          }
          if (response.ok && data.success) {
            onLogin && onLogin(email, data.isAdmin);
          } else {
            setError(data.message || 'Login failed.');
          }
        } catch (err) {
          setError('Unable to connect to server.');
        }
      } else {
        setError('Please enter both email and password.');
      }
    };
    console.log("From Db Email:", email, "Password:", password, "Error:", error);

    return (
      <div className="login-container">
        <form className="login-form" onSubmit={handleSubmit}>
          <img src="/logo.png" alt="Logo" className="login-logo" />
          <h2>Login</h2>
          <div>
            <label>Email:</label>
            <input
              type="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Password:</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit">Login</button>
        </form>
      </div>
    );
  }

  export default LoginPage;

  