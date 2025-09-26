import React from 'react';
import { FaUserCircle, FaKey } from 'react-icons/fa';
//import { useNotification } from '../context/NotificationContext.tsx';
import Avatar from './Avatar/Avatar.tsx';


const UserStatusBar = ({ email, isAdmin }) => {
  const roleLabel = isAdmin ? 'Admin Access' : 'User Access';
  const roleColor = isAdmin ? '#2e7d32' : '#1565c0';
  const roleBg = isAdmin ? '#e8f5e9' : '#e3f2fd';
//const { notify } = useNotification();
  const handlePasswordRequest = () => {
    // Trigger your request logic here
    alert('Password change request sent to admin.');
  };

  const handleLogout = () => {
    // Trigger your logout logic here
    alert('Logged out successfully.');
  };

  return (
    <div
      style={{
        background: '#ffffff',
        padding: '1rem 1.25rem',
        borderRadius: '12px',
        width: '100%',
        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        fontFamily: 'Segoe UI, sans-serif'
      }}
    >
      {/* Avatar Icon */}
      <Avatar email={email} role={isAdmin ? 'admin' : 'user'} />

      {/* Email and Role */}
      <div style={{ flexGrow: 1 }}>
        <div style={{ fontWeight: 600, fontSize: '1rem', color: '#333' }}>{email}</div>
        <div
          style={{
            marginTop: '0.3rem',
            display: 'inline-block',
            padding: '0.3rem 0.75rem',
            backgroundColor: roleBg,
            color: roleColor,
            borderRadius: '20px',
            fontSize: '0.60rem',
            fontWeight: 500
          }}
        >
          {roleLabel}
        </div>
      </div>

      {/* Password Change Icon for non-admins */}
      {!isAdmin && (
        <button
          onClick={handlePasswordRequest}
          style={{
            background: 'none',
            border: 'none',
            color: '#888',
            cursor: 'pointer',
            fontSize: '1.2rem'
          }}
          title="Request Password Change"
        >
          <FaKey />
        </button>
      )}


    </div>
  );
};

export default UserStatusBar;