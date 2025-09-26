// src/components/Avatar.tsx
import React from 'react';
import './Avatar.css'; // External CSS for styling

type AvatarProps = {
  email: string;
  role?: 'admin' | 'user' | 'guest'; // Optional role-based styling
  size?: number;
};

const Avatar: React.FC<AvatarProps> = ({ email, role = 'user', size = 36 }) => {
  const initial = email?.charAt(0)?.toUpperCase() || '?';

  const roleColors: Record<string, string> = {
    admin: '#d32f2f',
    user: '#1976d2',
    guest: '#9e9e9e',
  };

  const style: React.CSSProperties = {
    width: size,
    height: size,
    borderRadius: '50%',
    backgroundColor: roleColors[role] || '#ccc',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: size * 0.5,
    userSelect: 'none',
    transition: 'transform 0.3s ease',
    cursor: 'default',
  };

  return (
    <div
      className="avatar"
      style={style}
      title={email} // Tooltip with full email
    >
      {initial}
    </div>
  );
};

export default Avatar;