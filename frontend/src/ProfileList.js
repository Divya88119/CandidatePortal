import React, { useEffect, useState } from 'react';

function ProfileList({ candidateEmail }) {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfiles() {
      setLoading(true);
      try {
        const response = await fetch('http://localhost:5080/api/profile');
        const data = await response.json();
        if (response.ok) {
          // Filter profiles by logged-in candidate email
          setProfiles(data.filter(p => p.email === candidateEmail));
        }
      } catch {
        setProfiles([]);
      }
      setLoading(false);
    }
    fetchProfiles();
  }, [candidateEmail]);

  if (loading) return <div>Loading profiles...</div>;
  if (profiles.length === 0) return <div>No profiles found for {candidateEmail}.</div>;

  return (
    <div>
      <h2>Your Submitted Profiles</h2>
      <ul>
        {profiles.map(profile => (
          <li key={profile.id}>
            <strong>{profile.candidateName}</strong> - {profile.jobTitle} at {profile.companyName}<br />
            Status: {profile.applicationStatus}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ProfileList;
