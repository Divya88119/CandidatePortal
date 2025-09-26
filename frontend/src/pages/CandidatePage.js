import React, { useState, useEffect } from 'react';
import ProfileStatusFilter from '../ProfileStatusFilter';

const CandidatePage = () => {
  const [allProfiles, setAllProfiles] = useState([]);            
  const [filteredProfiles, setFilteredProfiles] = useState([]);  
  const [filters, setFilters] = useState({
    candidateName: '',
    contactNumber: '',
    experienceType: '',
    jobRoleReferredTo: '',
    locationPreference: '',
    applicationStatus: ''
  });
  const [loading, setLoading] = useState(true);

  // Fetch and normalize once
  useEffect(() => {
    fetch('http://localhost:5080/api/ResumeDetails')
      .then(res => res.json())
      .then(data => {
        const raw = Array.isArray(data.$values) ? data.$values : [];
        const normalized = raw
          .map(p => ({
            ...p,
            statusUpdates: Array.isArray(p.statusUpdates?.$values)
              ? p.statusUpdates.$values
              : []
          }))
          .filter(p => p && typeof p.candidateName === 'string' && p.resumeId);

        setAllProfiles(normalized);
        setFilteredProfiles(normalized);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching resumes:', err);
        setLoading(false);
      });
  }, []);

  // Recompute filteredProfiles whenever filters or allProfiles change
  useEffect(() => {
    let result = allProfiles;

    // candidateName filter (case-insensitive substring)
    if (filters.candidateName) {
      const term = filters.candidateName.toLowerCase();
      result = result.filter(p =>
        p.candidateName.toLowerCase().includes(term)
      );
    }

    // contactNumber filter
    if (filters.contactNumber) {
      const term = filters.contactNumber.toLowerCase();
      result = result.filter(p =>
        p.contactNumber.toLowerCase().includes(term)
      );
    }

    // locationPreference filter
    if (filters.locationPreference) {
      const term = filters.locationPreference.toLowerCase();
      result = result.filter(p =>
        p.locationPreference.toLowerCase().includes(term)
      );
    }

    // jobRoleReferredTo filter (nested)
    if (filters.jobRoleReferredTo) {
      const term = filters.jobRoleReferredTo.toLowerCase();
      result = result.filter(p =>
        p.statusUpdates?.[0]?.jobRoleReferredTo
          ?.toLowerCase()
          .includes(term)
      );
    }

    // experienceType exact match
    if (filters.experienceType) {
      result = result.filter(
        p => p.experienceType === filters.experienceType
      );
    }

    // applicationStatus exact match (nested)
    if (filters.applicationStatus) {
      result = result.filter(
        p =>
          p.statusUpdates?.[0]?.applicationStatus ===
          filters.applicationStatus
      );
    }

    setFilteredProfiles(result);
  }, [allProfiles, filters]);

  // Build dropdown options from the full list
  const getUniqueOptions = field => {
    const values = allProfiles.map(p =>
      ['applicationStatus', 'jobRoleReferredTo'].includes(field)
        ? p.statusUpdates?.[0]?.[field]
        : p[field]
    );
    return [...new Set(values.filter(Boolean))];
  };

  if (loading) {
    return <p>Loading candidate data…</p>;
  }

  return (
    <div>
      <h2>Candidate Profiles</h2>
      <ProfileStatusFilter
        filtered={filteredProfiles}
        filters={filters}
        setFilters={setFilters}
        getUniqueOptions={getUniqueOptions}
      />
    </div>
  );
};

export default CandidatePage;