import React, { useState, useEffect } from 'react';
import { FaEdit, FaSave, FaTimes, FaDownload, FaFileExcel, FaFilePdf } from 'react-icons/fa';
import './ProfileTable.css';
import './ProfileStatusFilter.css';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
//import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
//autoTable(jsPDF); // Explicitly attach the plugin to jsPDF



const ProfileTable = (email) => {
  const [profiles, setProfiles] = useState([]);
  const initialFormData = {
    resumeId: 0,
    candidateName: '',
    contactNumber: '',
    email: '',
    qualification: '',
    passout: '',
    experienceType: '',
    skills: '',
    locationPreference: '',
    willingToRelocate: false,

    experienceDetail: {
      experienceId: 0,
      resumeId: 0,
      yearsOfExperience: 0,
      designation: '',
      currentCompany: '',
      noticePeriod: '',
      currentCTC: 0,
      expectedCTC: 0
    },

    statusUpdates: []  // always an array
  };

  const [formData, setFormData] = useState(initialFormData);

  //const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [editIndex, setEditIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const profilesPerPage = 5;
  const [statusUpdates, setStatusUpdates] = useState([]);
  const [selectedStatusIndex, setSelectedStatusIndex] = useState(null);
  const [showStatusSelector, setShowStatusSelector] = useState(false);



  let userEmail = '';
  try {
    const userEmailRaw = localStorage.getItem('userEmail') || email;
    const parsed = JSON.parse(userEmailRaw);
    userEmail = typeof parsed === 'string' ? parsed : parsed?.candidateEmail || '';
  } catch (err) {
    console.warn('Failed to parse userEmail from localStorage:', err);
  }
  console.log('User email:', userEmail);
  useEffect(() => {
    if (!userEmail) {
      setMessage({ type: 'error', text: 'Missing user email. Please log in.' });
      setLoading(false);
      return;
    }


    const fetchProfiles = async () => {
      try {
        const res = await fetch(`http://localhost:5080/api/ResumeDetails/by-email?email=${userEmail}`);
        const data = await res.json();
        const rawList = Array.isArray(data.records?.$values)
          ? data.records.$values
          : Array.isArray(data.records)
            ? data.records
            : [];

        const normalized = rawList.map(profile => ({
          ...profile,
          experienceDetail: profile.experienceDetail || {},
          statusUpdates: Array.isArray(profile.statusUpdates?.$values)
            ? profile.statusUpdates.$values
            : profile.statusUpdates || []
        }));

        setProfiles(normalized);
      } catch (err) {
        console.error('Fetch error:', err);
        setMessage({ type: 'error', text: 'Failed to load profiles.' });
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, []);

  const indexOfLastProfile = currentPage * profilesPerPage;
  const indexOfFirstProfile = indexOfLastProfile - profilesPerPage;
  const currentProfiles = profiles.slice(indexOfFirstProfile, indexOfLastProfile);
  const totalPages = Math.ceil(profiles.length / profilesPerPage);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleExperienceChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      experienceDetail: {
        ...prev.experienceDetail,
        [field]: value
      }
    }));
  };

  const handleStatusChange = (index, field, value) => {
    const updated = [...formData.statusUpdates];
    updated[index][field] = value;
    setFormData(prev => ({ ...prev, statusUpdates: updated }));
  };

  const addNewStatusUpdate = () => {
    setFormData(prev => ({
      ...prev,
      statusUpdates: [
        ...prev.statusUpdates,
        {
          resumeId: prev.resumeId,
          applicationStatus: '',
          jobRoleReferredTo: '',
          companyReferredTo: '',
          locationOffered: '',
          offerLetterStatus: '',
          selectedJobPortal: '',
          interviewDate: null,
          dojDate: null,
          notes: '',
          createdBy: userEmail,
          updatedBy: userEmail
        }
      ]
    }));
  };
  /*  useEffect(() => {
        if (selectedProfile?.statusUpdates?.$values) {
          const updates = selectedProfile.statusUpdates.$values;
          setStatusUpdates(updates);
          setSelectedStatusIndex(updates.length - 1); // auto-select latest
        }
      }, [selectedProfile]);*/

  const validateForm = () => {
    if (!formData.candidateName || !formData.email || !formData.contactNumber) {
      setMessage({ type: 'error', text: 'Name, Email, and Contact Number are required.' });
      return false;
    }
    return true;
  };



  /*const handleStatusSelection = (candidate, status, index) => {
    setSelectedProfile(candidate);
    setSelectedStatusIndex(index);


    setFormData({
      candidateName: selectedProfile.candidateName || '',
      contactNumber: selectedProfile.contactNumber || '',
      email: selectedProfile.email || '',
      qualification: selectedProfile.qualification || '',
      passout: selectedProfile.passout || '',
      experienceType: selectedProfile.experienceType || '',
      yearsOfExperience: selectedProfile.experienceDetail?.yearsOfExperience || '',
      designation: selectedProfile.experienceDetail?.designation || '',
      currentCompany: selectedProfile.experienceDetail?.currentCompany || '',
      noticePeriod: selectedProfile.experienceDetail?.noticePeriod || '',
      currentCTC: selectedProfile.experienceDetail?.currentCTC || '',
      expectedCTC: selectedProfile.experienceDetail?.expectedCTC || '',
      skills: selectedProfile.experienceDetail?.skills || '',
      locationPreference: selectedProfile.locationPreference || '',
      willingToRelocate: selectedProfile.willingToRelocate || false,
      JobRoleReferredTo: status?.jobRoleReferredTo || '',
      CompanyReferredTo: status?.companyReferredTo || '',
      LocationOffered: status?.locationOffered || '',
      applicationStatus: status?.applicationStatus || '',
      InterviewDate: status?.interviewDate?.slice(0, 10) || '',
      DojDate: status?.dojDate?.slice(0, 10) || '',
      offerLetterStatus: status?.offerLetterStatus || '',
      selectedJobPortal: status?.selectedJobPortal || '',
      Notes: status?.notes || '',
    });

    setShowModal(true); // Open main modal after selection
    setShowStatusSelector(false); // Close status selector
  };*/

  const handleRadioChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const statusOptions = [
    'No Response',
    'Disconnected the Call',
    'Interested - Pending',
    'CV - Submitted to HR',
    'Interview Scheduled',
    'Shortlisted',
    'Offer Accepted - Joined',
    'Offer Accepted - Not Joined',
    'Rejected by HR', 'Not Interested'
  ];


  // inside your component, next to handleSave…
  const handleSave = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    console.log('🔔 handleSave invoked, formData =', formData);
    debugger;

    // Destructure for clarity
    const {
      resumeId,
      candidateName,
      contactNumber,
      email,
      qualification,
      passout,
      experienceType,
      skills,
      locationPreference,
      willingToRelocate,
      experienceDetail,
      statusUpdates
    } = formData;

    // Build your DTO payload
    const payload = {
      resumeId,
      candidateName,
      contactNumber,
      email,
      qualification,
      passout,
      experienceType,
      skills,
      locationPreference,
      willingToRelocate,
      updatedBy: userEmail,
      updatedAt: new Date().toISOString(),

      experienceDetail: {
        experienceId: experienceDetail.experienceId,
        resumeId,
        yearsOfExperience: experienceDetail.yearsOfExperience,
        designation: experienceDetail.designation,
        currentCompany: experienceDetail.currentCompany,
        noticePeriod: experienceDetail.noticePeriod,
        currentCTC: experienceDetail.currentCTC,
        expectedCTC: experienceDetail.expectedCTC
      },

      // HERE: map into an array, converting blank → null or proper ISO
      statusUpdates: (formData.statusUpdates || []).map(s => ({
        statusId: s.statusId,
        resumeId: formData.resumeId,
        applicationStatus: s.applicationStatus,
        jobRoleReferredTo: s.jobRoleReferredTo,
        companyReferredTo: s.companyReferredTo,
        locationOffered: s.locationOffered,
        offerLetterStatus: s.offerLetterStatus,
        selectedJobPortal: s.selectedJobPortal,

        // Convert blank strings into null, or format into full ISO
        interviewDate: s.interviewDate
          ? new Date(s.interviewDate).toISOString()
          : null,

        dojDate: s.dojDate
          ? new Date(s.dojDate).toISOString()
          : null,

        notes: s.notes,
        createdBy: s.createdBy || userEmail,
        updatedBy: userEmail
      }))

    };
    console.log('📤 Payload to send:', payload);

    fetch('http://localhost:5080/api/ResumeDetails/update', {
      method: 'PUT',
      mode: 'cors',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    })
      .then(async res => {
        if (!res.ok) {
          const text = await res.text();
          console.error('Update failed:', text);
          throw new Error(text || res.statusText);
        }
        return res.status === 204 ? payload : res.json();
      })
      /*.then(updatedData => {
        console.log('✅ Update succeeded:', updatedData);
        setProfiles(prev => {
          const copy = [...prev];
          copy[editIndex] = updatedData;
          return copy;
        });*/
      .then(updatedData => {
        // 1) Replace the item in-place by ID
        setProfiles(prev =>
          prev.map(item =>
            item.resumeId === updatedData.resumeId ? updatedData : item
          )
        );

        setMessage({ type: 'success', text: '✅ Profile updated successfully!' });
        setTimeout(() => setMessage({}), 3000);  // auto-dismiss after 3s
        setShowModal(false);
        setEditIndex(null);
      })
      .catch(err => {
        console.error('❌ handleSave error:', err);
        setMessage({ type: 'error', text: '❌ Failed to update profile.' });
      });
  };
  const exportToCSV = () => {
    const headers = ['Name', 'Contact', 'Email', 'Experience Type', 'Location'];
    const rows = profiles.map(p => [
      p.candidateName,
      p.contactNumber,
      p.email,
      p.experienceType,
      p.locationPreference
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(val => `"${val}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'candidate_profiles.csv';
    link.click();
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    console.log("Autotable Doc:" + typeof doc.autoTable); // Should log "function"

    const tableData = profiles.map(p => [
      p.candidateName,
      p.contactNumber,
      p.email,
      p.experienceType,
      p.locationPreference
    ]);

    doc.autoTable({
      head: [['Name', 'Contact', 'Email', 'Experience Type', 'Location']],
      body: tableData,
      styles: { fontSize: 8 }
    });

    doc.save('candidate_profiles.pdf');
  };


  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(profiles);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Profiles');
    XLSX.writeFile(workbook, 'candidate_profiles.xlsx');
  };


  // Always writes into statusUpdates[0]
  const updateStatusField = (field, value) => {
    setFormData(prev => {
      const first = prev.statusUpdates[0] || {};
      return {
        ...prev,
        statusUpdates: [
          { ...first, [field]: value }
        ]
      };
    });
  };
  // Inside your component:
  const handleEditClick = (candidate) => {
    // 1) Save the candidate for later
    setSelectedProfile(candidate);

    // 2) Normalize statusUpdates into a plain array
    const updates = Array.isArray(candidate.statusUpdates)
      ? candidate.statusUpdates.filter(s => s != null)
      : [];
    setStatusUpdates(updates);

    // 3a) ZERO statuses → open modal with candidate-only data
    if (updates.length === 0) {
      handleStatusSelection(candidate, null, null);
      return;
    }

    // 3b) EXACTLY ONE → auto-populate & open
    if (updates.length === 1) {
      handleStatusSelection(candidate, updates[0], 0);
      return;
    }

    // 3c) MULTIPLE → open modal + show the dropdown selector
    handleStatusSelection(candidate, null, null);
    setSelectedStatusIndex(null);
    setShowModal(true);
    setShowStatusSelector(true);
  };

  const handleStatusSelection = (candidate, status, index) => {

    // Always pick a status—either the one you passed in, or the first in the array
    const chosenStatus = status ?? candidate.statusUpdates?.[0] ?? null;
    // And fix the index too
    const chosenIndex = status != null
      ? index
      : (candidate.statusUpdates?.length > 0 ? 0 : null);

    // 1) Save the candidate/context
    setSelectedProfile(candidate);
    setSelectedStatusIndex(index);

    // 2) Build base candidate + nested experienceDetail
    const baseData = {
      resumeId: candidate.resumeId,
      candidateName: candidate.candidateName || '',
      contactNumber: candidate.contactNumber || '',
      email: candidate.email || '',
      qualification: candidate.qualification || '',
      passout: candidate.passout || '',
      experienceType: candidate.experienceType || '',
      skills: candidate.skills || '',
      locationPreference: candidate.locationPreference || '',
      willingToRelocate: candidate.willingToRelocate || false,

      experienceDetail: {
        experienceId: candidate.experienceDetail?.experienceId ?? 0,
        resumeId: candidate.resumeId,
        yearsOfExperience: candidate.experienceDetail?.yearsOfExperience || 0,
        designation: candidate.experienceDetail?.designation || '',
        currentCompany: candidate.experienceDetail?.currentCompany || '',
        noticePeriod: candidate.experienceDetail?.noticePeriod || '',
        currentCTC: candidate.experienceDetail?.currentCTC || 0,
        expectedCTC: candidate.experienceDetail?.expectedCTC || 0
      }
    };

    // 3) Shape a single status (if provided)
    /*const statusFields = status
      ? {
        statusId: status.statusId,
        resumeId: candidate.resumeId,
        applicationStatus: status.applicationStatus || '',
        jobRoleReferredTo: status.jobRoleReferredTo || '',
        companyReferredTo: status.companyReferredTo || '',
        locationOffered: status.locationOffered || '',
        offerLetterStatus: status.offerLetterStatus || '',
        selectedJobPortal: status.selectedJobPortal || '',
        interviewDate: status.interviewDate?.slice(0, 10) || '',
        dojDate: status.dojDate?.slice(0, 10) || '',
        notes: status.notes || '',
        createdBy: status.createdBy || userEmail,
        updatedBy: status.updatedBy || userEmail
      }
      : null;*/

    // Map that chosenStatus into your flat statusFields
    const statusFields = chosenStatus
      ? {
        statusId: chosenStatus.statusId,
        resumeId: chosenStatus.resumeId,
        JobRoleReferredTo: chosenStatus.jobRoleReferredTo || '',
        CompanyReferredTo: chosenStatus.companyReferredTo || '',
        LocationOffered: chosenStatus.locationOffered || '',
        applicationStatus: chosenStatus.applicationStatus || '',
        InterviewDate: chosenStatus.interviewDate?.slice(0, 10) || '',
        DojDate: chosenStatus.dojDate?.slice(0, 10) || '',
        offerLetterStatus: chosenStatus.offerLetterStatus || '',
        selectedJobPortal: chosenStatus.selectedJobPortal || '',
        Notes: chosenStatus.notes || ''
      }
      : {
        JobRoleReferredTo: '',
        CompanyReferredTo: '',
        LocationOffered: '',
        applicationStatus: '',
        InterviewDate: '',
        DojDate: '',
        offerLetterStatus: '',
        selectedJobPortal: '',
        Notes: ''
      };


    // 4) Always make an array for statusUpdates
    const statusUpdatesArray = statusFields ? [chosenStatus] : [];

    // 5) **Merge into formData** so your UI inputs pick up the nested values
    setFormData({
      ...baseData,
      ...(statusFields || {  // one‐time flatten of statusFields or blanks
        JobRoleReferredTo: '',
        CompanyReferredTo: '',
        LocationOffered: '',
        applicationStatus: '',
        InterviewDate: '',
        DojDate: '',
        Notes: '',
        selectedJobPortal: '',
        offerLetterStatus: ''
      }),
      //statusUpdates: statusFields ? [statusFields] : []

      statusUpdates: statusUpdatesArray
    });

    // Debug right away:
    console.log('🛠 formData after selection:', {
      ...baseData,
      statusUpdates: statusFields ? [statusFields] : []
    });

    // 6) Toggle your modals
    setShowStatusSelector(false);
    setShowModal(true);
  };
  if (loading) return <p>Loading your profiles...</p>;
  if (profiles.length === 0) return <p>No profiles found for your account.</p>;
  console.log("Status Updates Length: " + statusUpdates.length);
  console.log("Profiles Length: " + profiles.length);


  return (
    <div className="my-profile-container">
      <h2>My Profiles</h2>
      <div className="export-buttons">
        <button className="export-btn" onClick={exportToCSV}>
          <FaDownload /> CSV
        </button>
        <button className="export-btn" onClick={exportToExcel}>
          <FaFileExcel />   Excel
        </button>
        <button className="export-btn" onClick={exportToPDF}>
          <FaFilePdf />    PDF
        </button>
      </div>


      {message && <div className={`message ${message.type}`}>{message.text}</div>}

      <table className="profile-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Contact</th>
            <th>Email</th>
            <th>Experience Type</th>
            <th>Location</th>

            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentProfiles.map((p, idx) => (
            <tr key={p.resumeId}>
              <td>{p.candidateName}</td>
              <td>{p.contactNumber}</td>
              <td>{p.email}</td>
              <td>{p.experienceType}</td>
              <td>{p.locationPreference}</td>

              <td>
                <button onClick={() => handleEditClick(p)} title="Edit">
                  <FaEdit />
                </button>
              </td>

            </tr>
          ))}
        </tbody>
      </table>

      <div className="pagination">
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            className={currentPage === i + 1 ? 'active' : ''}
            onClick={() => setCurrentPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      {showModal && selectedProfile && (
        <form onSubmit={handleSave} className="modal-form">
          <div className="form-grid">
            {/* Left Column */}
            <div className="form-column">
              <div className="form-group">
                <label>Candidate Name:</label>
                <input name="candidateName" value={formData.candidateName} onChange={(e) => handleChange(e.target.name, e.target.value)} />
              </div>
              <div className="form-group">
                <label>Contact Number:</label>
                <input name="contactNumber" value={formData.contactNumber} onChange={(e) => handleChange(e.target.name, e.target.value)} />
              </div>
              <div className="form-group">
                <label>Qualification:</label>
                <input name="qualification" value={formData.qualification} onChange={(e) => handleChange(e.target.name, e.target.value)} />
              </div>
              <div className="form-group">
                <label>Passout:</label>
                <input name="passout" value={formData.passout} onChange={(e) => handleChange(e.target.name, e.target.value)} />
              </div>
              <div className="form-group">
                <label>Email:</label>
                <input name="email" value={formData.email} onChange={(e) => handleChange(e.target.name, e.target.value)} />
              </div>
            </div>

            {/* Right Column */}
            <div className="form-column">
              <div className="form-group">
                <label>Experience Type:</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="experienceType" value="Fresher" checked={formData.experienceType === 'Fresher'} onChange={handleRadioChange} />
                    Fresher
                  </label>
                  <label>
                    <input type="radio" name="experienceType" value="Experience" checked={formData.experienceType === 'Experience'} onChange={handleRadioChange} />
                    Experience
                  </label>
                </div>
              </div>

              {formData.experienceType === 'Experience' && (
                <>
                  <div className="form-group">
                    <label>Years of Experience:</label>
                    <input
                      name="yearsOfExperience"
                      value={formData.experienceDetail.yearsOfExperience}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          experienceDetail: {
                            ...prev.experienceDetail,
                            yearsOfExperience: +e.target.value || 0
                          }
                        }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Designation:</label>
                    <input
                      name="designation"
                      value={formData.experienceDetail.designation}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          experienceDetail: {
                            ...prev.experienceDetail,
                            designation: e.target.value
                          }
                        }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Current Company:</label>
                    <input
                      name="currentCompany"
                      value={formData.experienceDetail.currentCompany}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          experienceDetail: {
                            ...prev.experienceDetail,
                            currentCompany: e.target.value
                          }
                        }))
                      }
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {Array.isArray(statusUpdates) && statusUpdates.length > 1 && (
            <div className="form-group full-width">
              <label htmlFor="statusUpdateSelect">📝 Select Status Update:</label>
              <select
                id="statusUpdateSelect"
                value={selectedStatusIndex ?? ''}
                onChange={e => {
                  const idx = parseInt(e.target.value, 10);
                  if (isNaN(idx)) {
                    setSelectedStatusIndex(null);
                    return;
                  }
                  const sel = statusUpdates[idx];
                  setSelectedStatusIndex(idx);

                  // seed formData.statusUpdates[0] with the chosen item
                  setFormData(prev => ({
                    ...prev,
                    statusUpdates: [{
                      statusId: sel.statusId,
                      resumeId: sel.resumeId,
                      applicationStatus: sel.applicationStatus || '',
                      jobRoleReferredTo: sel.jobRoleReferredTo || '',
                      companyReferredTo: sel.companyReferredTo || '',
                      locationOffered: sel.locationOffered || '',
                      offerLetterStatus: sel.offerLetterStatus || '',
                      selectedJobPortal: sel.selectedJobPortal || '',
                      interviewDate: sel.interviewDate?.slice(0, 10) || '',
                      dojDate: sel.dojDate?.slice(0, 10) || '',
                      notes: sel.notes || '',
                      createdBy: sel.createdBy || '',
                      updatedBy: sel.updatedBy || ''
                    }]
                  }));
                }}
              >
                <option value="">-- Select a status update --</option>
                {statusUpdates.map((s, i) => (
                  <option key={s.statusId || i} value={i}>
                    {`${s.applicationStatus} | ${s.companyReferredTo} | ${s.jobRoleReferredTo}`}
                  </option>
                ))}
              </select>


              {/* 🧠 Bonus: Preview of selected status */}
              {selectedStatusIndex !== null && statusUpdates[selectedStatusIndex] && (
                <div className="status-preview">
                  <p><strong>📌 Notes:</strong> {statusUpdates[selectedStatusIndex].notes || '—'}</p>
                  <p><strong>🏥 Company:</strong> {statusUpdates[selectedStatusIndex].companyReferredTo || '—'}</p>
                  <p><strong>🧑‍⚕️ Role:</strong> {statusUpdates[selectedStatusIndex].jobRoleReferredTo || '—'}</p>
                  <p><strong>📅 Updated At:</strong> {statusUpdates[selectedStatusIndex].updatedAt?.slice(0, 10) || '—'}</p>
                </div>
              )}

              {/* 🧠 Bonus: Cancel/reset option */}
              <button
                type="button"
                className="btn btn-secondary mt-2"
                onClick={() => {
                  setSelectedStatusIndex(null);
                  setFormData(prev => ({
                    ...prev,
                    JobRoleReferredTo: '',
                    CompanyReferredTo: '',
                    LocationOffered: '',
                    applicationStatus: '',
                    InterviewDate: '',
                    DojDate: '',
                    offerLetterStatus: '',
                    selectedJobPortal: '',
                    Notes: '',
                  }));
                }}
              >
                ❌ Clear Selection
              </button>
            </div>
          )}


          {/* Status Section */}
          <h3>Status Update</h3>
          <div className="form-grid">
            <div className="form-column">
              <div className="form-group">
                <label>Job Role:</label>
                <input
                  name="jobRoleReferredTo"
                  value={formData.statusUpdates[0]?.jobRoleReferredTo || ''}
                  onChange={e => {
                    const value = e.target.value;
                    setFormData(prev => ({
                      ...prev,
                      statusUpdates: [
                        { ...prev.statusUpdates[0], jobRoleReferredTo: value }
                      ]
                    }));
                  }}
                />


              </div>
              <div className="form-group">
                <label>Company:</label>
                <input
                  name="companyReferredTo"
                  value={formData.statusUpdates[0]?.companyReferredTo || ''}
                  onChange={e => {
                    const updated = {
                      ...formData.statusUpdates[0],
                      companyReferredTo: e.target.value
                    };
                    setFormData(prev => ({
                      ...prev,
                      statusUpdates: [updated]
                    }));
                  }}
                />

              </div>
              <div className="form-group">
                <label>Location:</label>
                <input
                  name="locationOffered"
                  value={formData.statusUpdates[0]?.locationOffered || ''}
                  onChange={e => {
                    const updated = {
                      ...formData.statusUpdates[0],
                      locationOffered: e.target.value
                    };
                    setFormData(prev => ({
                      ...prev,
                      statusUpdates: [updated]
                    }));
                  }}
                />

              </div>
            </div>

            <div className="form-column">
              <div className="form-group">
                <label>Application Status:</label>
                <select
                  name="applicationStatus"
                  value={formData.statusUpdates[0]?.applicationStatus || ''}
                  onChange={e => {
                    const updated = {
                      ...formData.statusUpdates[0],
                      applicationStatus: e.target.value
                    };
                    setFormData(prev => ({
                      ...prev,
                      statusUpdates: [updated]
                    }));
                  }}
                >
                  {statusOptions.map(opt => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

              </div>
              {/* Interview Date */}
              <div className="form-group">
                <label>Interview Date:</label>
                <input
                  type="date"
                  name="interviewDate"
                  value={formData.statusUpdates[0]?.interviewDate || ''}
                  onChange={e => updateStatusField('interviewDate', e.target.value)}
                />
              </div>

              {/* DOJ */}
              <div className="form-group">
                <label>DOJ:</label>
                <input
                  type="date"
                  name="dojDate"
                  value={formData.statusUpdates[0]?.dojDate || ''}
                  onChange={e => updateStatusField('dojDate', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="form-group full-width">
            <label>Notes:</label>
            <textarea
              name="notes"
              value={formData.statusUpdates[0]?.notes || ''}
              onChange={e => {
                const updated = {
                  ...formData.statusUpdates[0],
                  notes: e.target.value
                };
                setFormData(prev => ({
                  ...prev,
                  statusUpdates: [updated]
                }));
              }}
            />
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button type="submit" className="btn btn-save">
              <FaSave style={{ marginRight: '6px' }} />
              Save Changes
            </button>
            <button
              type="button"
              className="btn btn-cancel"
              onClick={() => setShowModal(false)}
            >
              <FaTimes style={{ marginRight: '6px' }} />
              Cancel
            </button>
          </div>
        </form>

      )}
    </div>
  );
};

export default ProfileTable;