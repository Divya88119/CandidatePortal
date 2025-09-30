import React, { useState, useEffect } from 'react';
import { FaEye } from 'react-icons/fa';
import CandidateDirectoryPopup from './pages/CandidateDirectoryPopup.js';
import './ProfileStatusFilter.css';


// ✅ Add this utility function here
/*const getStatusClass = (status) => {
  switch (status?.toLowerCase()) {
    case 'no response': return 'status-no-response';
    case 'disconnected the call': return 'status-disconnected';
    case 'interested - pending': return 'status-pending';
    case 'cv - submitted to hr': return 'status-submitted';
    case 'interview scheduled': return 'status-interview';
    case 'shortlisted': return 'status-shortlisted';
    case 'offer accepted - joined': return 'status-joined';
    case 'offer accepted - not joined': return 'status-not-joined';
    case 'rejected': return 'status-rejected';
    case 'not interested': return 'status-not-interested';
    default: return 'status-default';
  }
};*/

/*const [profiles, setProfiles]             = useState([]);      // full list
const [filteredProfiles, setFilteredProfiles] = useState([]); // to pass down
const [filters, setFilters]               = useState({
  candidateName: '',
  contactNumber: '',
  experienceType: '',
  jobRoleReferredTo: '',
  locationPreference: '',
  applicationStatus: '',
});

useEffect(() => {
  let result = profiles;

  // Text inputs: case-insensitive includes
  if (filters.candidateName) {
    const term = filters.candidateName.toLowerCase();
    result = result.filter(p =>
      p.candidateName.toLowerCase().includes(term)
    );
  }

  if (filters.contactNumber) {
    const term = filters.contactNumber.toLowerCase();
    result = result.filter(p =>
      p.contactNumber.toLowerCase().includes(term)
    );
  }

  if (filters.locationPreference) {
    const term = filters.locationPreference.toLowerCase();
    result = result.filter(p =>
      p.locationPreference.toLowerCase().includes(term)
    );
  }

  if (filters.jobRoleReferredTo) {
    const term = filters.jobRoleReferredTo.toLowerCase();
    result = result.filter(p =>
      p.statusUpdates?.[0]?.jobRoleReferredTo
        ?.toLowerCase()
        .includes(term)
    );
  }

  // Selects: exact match
  if (filters.experienceType) {
    result = result.filter(p =>
      p.experienceType === filters.experienceType
    );
  }

  if (filters.applicationStatus) {
    result = result.filter(p =>
      p.statusUpdates?.[0]?.applicationStatus ===
      filters.applicationStatus
    );
  }

  setFilteredProfiles(result);
}, [filters, profiles]);
// after fetching profiles:
useEffect(() => {
  setFilteredProfiles(profiles);
}, [profiles]);*/



const getStatusMeta = (status) => {
  const normalized = status?.toLowerCase();
  switch (normalized) {
    case 'no response': return { class: 'status-no-response', icon: '🚫' };
    case 'disconnected the call': return { class: 'status-disconnected', icon: '📴' };
    case 'interested - pending': return { class: 'status-pending', icon: '⏳' };
    case 'cv - submitted to hr': return { class: 'status-submitted', icon: '📤' };
    case 'interview scheduled': return { class: 'status-interview', icon: '📅' };
    case 'shortlisted': return { class: 'status-shortlisted', icon: '⭐' };
    case 'offer accepted - joined': return { class: 'status-joined', icon: '✅' };
    case 'offer accepted - not joined': return { class: 'status-not-joined', icon: '❌' };
    case 'rejected by hr': return { class: 'status-rejected', icon: '🚫' };
    case 'not interested': return { class: 'status-not-interested', icon: '🙅‍♀️' };
    default: return { class: 'status-default', icon: '❔' };
  }
};


const statusLegendItems = [
  { label: 'No Response', class: 'status-no-response', icon: '🚫' },
  { label: 'Disconnected the Call', class: 'status-disconnected', icon: '📴' },
  { label: 'Interested - Pending', class: 'status-pending', icon: '⏳' },
  { label: 'CV - Submitted to HR', class: 'status-submitted', icon: '📤' },
  { label: 'Interview Scheduled', class: 'status-interview', icon: '📅' },
  { label: 'Shortlisted', class: 'status-shortlisted', icon: '⭐' },
  { label: 'Offer Accepted - Joined', class: 'status-joined', icon: '✅' },
  { label: 'Offer Accepted - Not Joined', class: 'status-not-joined', icon: '❌' },
  { label: 'Rejected by HR', class: 'status-rejected', icon: '🚫' },
  { label: 'Not Interested', class: 'status-not-interested', icon: '🙅‍♀️' },
  { label: 'Unknown', class: 'status-default', icon: '❔' }
];


const ProfileStatusFilter = ({ filtered, filters, setFilters, getUniqueOptions }) => {
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const handleViewDetails = (candidate) => {
    setSelectedCandidate(candidate);
  };

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

const [showLegend, setShowLegend] = useState(true);

  return (
    <div>
      {/* ✅ Status Legend */}
      <div className="status-legend-container">
        <button className="toggle-legend-btn" onClick={() => setShowLegend(prev => !prev)}>
          {showLegend ? 'Hide Status Legend' : 'Show Status Legend'}
        </button>

        {showLegend && (
          <div className="status-legend">
            <strong>Status Legend:</strong>
            <ul>
              {statusLegendItems.map((item, idx) => (
                <li key={idx}>
                  <span className={`status-badge ${item.class}`}>{item.icon} {item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="profile-table-container">
        <table className="profile-table">
          <thead>
            <tr>
              <th>Name<br />
                <input type="text" value={filters.candidateName} placeholder="Filter..."
                  onChange={e => setFilters(f => ({ ...f, candidateName: e.target.value }))} />
              </th>
              <th>Contact No.<br />
                <input type="text" value={filters.contactNumber} placeholder="Filter..."
                  onChange={e => setFilters(f => ({ ...f, contactNumber: e.target.value }))} />
              </th>
              <th>Experience Type<br />
                <select value={filters.experienceType}
                  onChange={e => setFilters(f => ({ ...f, experienceType: e.target.value }))}>
                  <option value="">All</option>
                  {getUniqueOptions('experienceType').map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </th>
              <th>Job Role Referred To<br />
                <input type="text" value={filters.jobRoleReferredTo} placeholder="Filter..."
                  onChange={e => setFilters(f => ({ ...f, jobRoleReferredTo: e.target.value }))} />
              </th>
              <th>Location Preference<br />
                <input type="text" value={filters.locationPreference} placeholder="Filter..."
                  onChange={e => setFilters(f => ({ ...f, locationPreference: e.target.value }))} />
              </th>
              <th>Application Status<br />
                <select value={filters.applicationStatus}
                  onChange={e => setFilters(f => ({ ...f, applicationStatus: e.target.value }))}>
                  <option value="">All</option>
                  {getUniqueOptions('applicationStatus').map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>



            {Array.isArray(filtered) && filtered.map((profile, index) => {
              if (!profile || typeof profile.candidateName !== 'string') {
                console.warn(`Skipping invalid profile at index ${index}`, profile);
                return null;
              }
              const statusMeta = getStatusMeta(profile.statusUpdates?.[0]?.applicationStatus);
              return (
                <tr key={profile.resumeId || index}>
                  <td>{profile.candidateName}</td>
                  <td>{profile.contactNumber}</td>
                  <td>{profile.experienceType}</td>
                  <td>{profile.statusUpdates?.[0]?.jobRoleReferredTo || '-'}</td>
                  <td>{profile.locationPreference}</td>
                  <td>


                    <span
                      className={`status-badge ${statusMeta.class}`}
                      title={profile.statusUpdates?.[0]?.applicationStatus}
                    >
                      {statusMeta.icon} {profile.statusUpdates?.[0]?.applicationStatus || 'Pending'}
                    </span>
                  </td>
                  <td>
                    <FaEye title="View Details" style={{ cursor: 'pointer' }} onClick={() => handleViewDetails(profile)} />
                  </td>
                </tr>
              );
            })}


          </tbody>
        </table>

        {selectedCandidate && (
          <CandidateDirectoryPopup candidate={selectedCandidate} onClose={() => setSelectedCandidate(null)} />
        )}
      </div>
    </div>
  );
};

export default ProfileStatusFilter;