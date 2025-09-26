import React, { useEffect, useState } from 'react';

function ProfileUserFilter({ onChange }) {
  const [userOptions, setUserOptions] = useState([]);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    fetch('http://localhost:5080/api/auth/all-users')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setUserOptions(data);
      })
      .catch(() => setUserOptions([]));
  }, []);

  const handleChange = e => {
    setUserEmail(e.target.value);
    if (onChange) onChange(e.target.value);
  };

  return (
    <div style={{ display: 'inline-block', marginLeft: 16 }}>
      <label style={{ fontWeight: 500, marginRight: 8 }}>Filter by User:</label>
      <select value={userEmail} onChange={handleChange}>
        <option value="">All Users</option>
        {userOptions.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}

export default ProfileUserFilter;
