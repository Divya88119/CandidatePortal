import React, { useState } from 'react';
import './CandidateProfileForm.css';

const initialStatusOptions = [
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

const initialFormState = {
  candidateName: "",
  contactNumber: "",
  email: "",
  qualification: "",
  passout: "",
  experienceType: "Fresher",
  skills: "",
  locationPreference: "",
  willingToRelocate: false,
  resumeFile: null,
  resumeNotAvailable: false,
  designation: "",
  currentCompany: "",
  noticePeriod: "",
  yearsOfExperience: "",
  currentCTC: "",
  expectedCTC: "",
  applicationStatus: "",
  jobRoleReferredTo: "",
  companyReferredTo: "",
  locationOffered: "",
  offerLetterStatus: "",
  selectedJobPortal: "",
  interviewDate: "",
  dojDate: "",
  notes: ""
};

const formatStatusUpdates = statusUpdates => {
  if (!Array.isArray(statusUpdates)) return [];

  return statusUpdates.map((status, index) => ({
    key: index,
    applicationStatus: status.applicationStatus || '',
    jobRoleReferredTo: status.jobRoleReferredTo || '',
    companyReferredTo: status.companyReferredTo || '',
    locationOffered: status.locationOffered || '',
    offerLetterStatus: status.offerLetterStatus || '',
    selectedJobPortal: status.selectedJobPortal || '',
    interviewDate: status.interviewDate || '',
    dojDate: status.dojDate || '',
    notes: status.notes || '',
    createdAt: status.createdAt || '',
  }));
};


function getTodayDateString() {
  const today = new Date();
  return today.toISOString().slice(0, 10);
}

const StatusTimeline = ({ statusHistory }) => {
  const [isVisible, setIsVisible] = useState(true);

  if (!statusHistory || statusHistory.length === 0 || !isVisible) return null;

  return (
    <div className="status-timeline">
      <div className="status-timeline-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

      <h4>Status History</h4>
      <button
          type="button"
          onClick={() => setIsVisible(false)}
          style={{
            fontSize: '1.2rem',
            lineHeight: '1',
            border: 'none',
            background: 'transparent',
            cursor: 'pointer'
          }}
          aria-label="Close status history"
        >
          ❌
        </button>
      </div>

      {statusHistory.map(status => (
        <div key={status.key} className="status-card">
          <p><strong>{status.applicationStatus}</strong> — {status.jobRoleReferredTo} at {status.companyReferredTo}</p>
          <p>📍 {status.locationOffered} | Portal: {status.selectedJobPortal}</p>
          <p>📅 Interview: {status.interviewDate || 'N/A'} | DOJ: {status.dojDate || 'N/A'}</p>
          <p>💬 Notes: {status.notes}</p>
          <p style={{ fontSize: '0.8em', color: '#888' }}>Logged on: {new Date(status.createdAt).toLocaleString()}</p>
          <hr />
        </div>
      ))}
    </div>
  );
};

function CandidateProfileForm({ onSubmit, email }) {
  // New Code Started
  const [formEnabled, setFormEnabled] = useState(false);
  const [popupData, setPopupData] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [form, setForm] = useState(initialFormState);
  const [existingData, setExistingData] = useState(null);
  const [statusHistory, setStatusHistory] = useState([]);

  // new code Ended
  const [contactError, setContactError] = useState('');
  const [isContactValid, setIsContactValid] = useState(false);
  const [resumeExists, setResumeExists] = useState(false);
  const [statusOptions, setStatusOptions] = useState(initialStatusOptions);
  const [newStatus, setNewStatus] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [popupCandidates, setPopupCandidates] = useState([]);
  const [selectedCandidateIndex, setSelectedCandidateIndex] = useState(0);
// 1) Keep your history in state
  //const [statusHistory, setStatusHistory] = useState([]);

// 2) Whenever selectedProfile changes, reset or load history
  /*useEffect(() => {
    if (selectedProfile && Array.isArray(selectedProfile.statusUpdates)) {
      setStatusHistory(selectedProfile.statusUpdates);
    } else {
      // New‐entry mode or no profile → clear out history
      setStatusHistory([]);
    }
  }, [selectedProfile]);*/


const handleEditExisting = () => {
  if (!selectedCandidateIndex) {
    console.error("No candidate selected.");
    return;
  }

  const [candidateIndexStr, statusIndexStr] = selectedCandidateIndex.split('-');
  const candidateIndex = parseInt(candidateIndexStr, 10);
  const statusIndex = parseInt(statusIndexStr, 10);

  const selectedCandidate = popupCandidates?.[candidateIndex];
  const selectedStatus = selectedCandidate?.statusUpdates?.$values?.[statusIndex];

  if (!selectedCandidate || !selectedStatus) {
    console.error("Invalid selection.");
    return;
  }

  setFormEnabled(true);

  // Top-level fields
  setForm(prev => ({
    ...prev,
    candidateName: selectedCandidate.candidateName || '',
    qualification: selectedCandidate.qualification || '',
    passout: selectedCandidate.passout || '',
    experienceType: selectedCandidate.experienceType || 'Fresher',
    email: selectedCandidate.email || '',
    contactNumber: selectedCandidate.contactNumber || '',
    locationPreference: selectedCandidate.locationPreference || '',
    willingToRelocate: selectedCandidate.willingToRelocate || false,
    skills: selectedCandidate.skills || '',
  }));

  // Experience Detail
  const exp = selectedCandidate.experienceDetail;
  if (exp) {
    setForm(prev => ({
      ...prev,
      yearsOfExperience: exp.yearsOfExperience || '',
      designation: exp.designation || '',
      currentCompany: exp.currentCompany || '',
      noticePeriod: exp.noticePeriod || '',
      currentCTC: exp.currentCTC || '',
      expectedCTC: exp.expectedCTC || '',
    }));
  }

  // Status Update — now using the selected one
  setForm(prev => ({
    ...prev,
    applicationStatus: selectedStatus.applicationStatus || '',
    jobRoleReferredTo: selectedStatus.jobRoleReferredTo || '',
    companyReferredTo: selectedStatus.companyReferredTo || '',
    locationOffered: selectedStatus.locationOffered || '',
    offerLetterStatus: selectedStatus.offerLetterStatus || '',
    selectedJobPortal: selectedStatus.selectedJobPortal || '',
    interviewDate: selectedStatus.interviewDate || '',
    dojDate: selectedStatus.dojDate || '',
    notes: selectedStatus.notes || '',
  }));

  // Optional: show full history
  setStatusHistory(formatStatusUpdates(selectedCandidate.statusUpdates.$values));

  setShowPopup(false);
  setIsEditing(true);
  setResumeExists(true);
};

  /*const handleEditExisting = () => {

    const selectedCandidate = popupCandidates?.[selectedCandidateIndex];
    setFormEnabled(true);
    if (!selectedCandidate) {
      console.error("No candidate selected or index out of bounds.");
      return;
    }




    // Top-level fields
    setForm(prev => ({
      ...prev,
      candidateName: selectedCandidate.candidateName || '',
      qualification: selectedCandidate.qualification || '',
      passout: selectedCandidate.passout || '',
      experienceType: selectedCandidate.experienceType || 'Fresher',
      email: selectedCandidate.email || '',
      contactNumber: selectedCandidate.contactNumber || '',
      locationPreference: selectedCandidate.locationPreference || '',
      willingToRelocate: selectedCandidate.willingToRelocate || false,
      skills: selectedCandidate.skills || '',
    }));

    // Experience Detail (nested)
    if (selectedCandidate.experienceDetail) {
      const exp = selectedCandidate.experienceDetail;
      setForm(prev => ({
        ...prev,
        yearsOfExperience: exp.yearsOfExperience || '',
        designation: exp.designation || '',
        currentCompany: exp.currentCompany || '',
        noticePeriod: exp.noticePeriod || '',
        currentCTC: exp.currentCTC || '',
        expectedCTC: exp.expectedCTC || '',
      }));
    }

    // Status Updates (nested array — use first one or map to UI)
    /*if (selectedCandidate.statusUpdates &&
      Array.isArray(selectedCandidate.statusUpdates.$values) &&
      selectedCandidate.statusUpdates.$values.length > 0
    ) {
      const status = selectedCandidate.statusUpdates[0]; // or loop through if needed
      setForm(prev => ({
        ...prev,
        applicationStatus: status.applicationStatus || '',
        jobRoleReferredTo: status.jobRoleReferredTo || '',
        companyReferredTo: status.companyReferredTo || '',
        locationOffered: status.locationOffered || '',
        offerLetterStatus: status.offerLetterStatus || '',
        selectedJobPortal: status.selectedJobPortal || '',
        interviewDate: status.interviewDate || '',
        dojDate: status.dojDate || '',
        notes: status.notes || '',
      }));
      setStatusHistory(formatStatusUpdates(selectedCandidate.statusUpdates.$values));
    }*/

    /*const statusArray = selectedCandidate?.statusUpdates?.$values;

    if (Array.isArray(statusArray) && statusArray.length > 0) {
      const status = statusArray[0];

      if (status) {
        setForm(prev => ({
          ...prev,
          applicationStatus: status.applicationStatus || '',
          jobRoleReferredTo: status.jobRoleReferredTo || '',
          companyReferredTo: status.companyReferredTo || '',
          locationOffered: status.locationOffered || '',
          offerLetterStatus: status.offerLetterStatus || '',
          selectedJobPortal: status.selectedJobPortal || '',
          interviewDate: status.interviewDate || '',
          dojDate: status.dojDate || '',
          notes: status.notes || '',
        }));

        setStatusHistory(formatStatusUpdates(statusArray));
      }
    }




    setFormEnabled(true);
    setShowPopup(false);
    setIsEditing(true);
    setResumeExists(true);
  };*/

  const handleChange = async e => {

    const { name, value, type, checked, files } = e.target;

    let newValue = value;
    if (type === 'checkbox') newValue = checked;
    if (type === 'file') newValue = files[0];

    setForm(prev => ({ ...prev, [name]: newValue }));


    if (name === 'contactNumber') {
      const isValidFormat = /^\d{10}$/.test(value);
      if (!isValidFormat) {
        setContactError('Contact number must be 10 digits.');
        setIsContactValid(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:5080/api/ResumeDetails/check-contact?contactNumber=${value}`);
        const data = await response.json();

        if (data.exists && Array.isArray(data.records?.$values)) {
          setContactError('');
          setIsContactValid(true);
          setResumeExists(true);
          setFormEnabled(true); // keep form disabled
          setShowPopup(true);
          setPopupCandidates(data.records?.$values);
          setSelectedCandidateIndex(0); // default to first


          console.log('Popup trigger check:', {
            exists: data.exists,
            records: data.records,
            showPopup: showPopup
          });




        } else {
          setContactError('');
          setIsContactValid(true);
          setResumeExists(false);
          setShowPopup(false);
          setFormEnabled(true); // enable form for new entry
          setForm(prev => ({
            ...prev,
            candidateName: '',
            qualification: '',
            passout: '',
            experienceType: 'Fresher',
            email: '',
            contactNumber: value
          }));
        }
      } catch (err) {
        setContactError('Error checking contact number.');
        setIsContactValid(false);
      }
    }
  };

  const handleCandidateSelect = index => {
    setSelectedCandidateIndex(index);
  };


  const handleRadioChange = e => {
    setForm(prev => ({ ...prev, experienceType: e.target.value }));
  };

const handleCancel = () => {
    //setSelectedProfile(null);
    setStatusHistory([]);
    setForm(initialFormState);
  };

  const handleSubmit = async e => {
    e.preventDefault();

    const formData = new FormData();
    const userEmail = localStorage.getItem('userEmail') || email || form.email;
    console.log("User email for userEmail:", userEmail);
    console.log("User email for email:", email);
    console.log("User email for form.email:", form.email);

    // 📎 Resume File
    formData.append("resumeFile", form.resumeFile);

    // 📄 ResumeDetail
    const resumeDetail = {
      candidateName: form.candidateName,
      contactNumber: form.contactNumber,
      email: form.email,
      qualification: form.qualification,
      passout: form.passout,
      experienceType: form.experienceType, // "Fresher" or "Experience"
      skills: form.skills,
      resumeFilePath: form.resumeFilePath, // optional, backend may set this
      locationPreference: form.locationPreference,
      willingToRelocate: form.willingToRelocate,
      createdAt: new Date().toISOString(),
      createdBy: email, // or current user
      updatedAt: new Date().toISOString(),
      updatedBy: email
    };


    // 🧠 ExperienceDetails
    const experienceDetails = Array.isArray(form.experiences)
      ? form.experiences.map(exp => ({
        yearsOfExperience: exp.yearsOfExperience,
        designation: exp.designation,
        currentCompany: exp.currentCompany,
        noticePeriod: exp.noticePeriod,
        currentCTC: exp.currentCTC,
        expectedCTC: exp.expectedCTC
      }))
      : [];



    // 📌 StatusUpdate
    const statusUpdate = {
      applicationStatus: form.applicationStatus, // e.g. "Submitted"
      jobRoleReferredTo: form.jobRoleReferredTo,
      companyReferredTo: form.companyReferredTo,
      locationOffered: form.locationOffered,
      offerLetterStatus: form.offerLetterStatus,
      selectedJobPortal: form.selectedJobPortal,
      interviewDate: form.interviewDate || null,
      dojDate: form.dojDate || null,
      notes: form.notes,
      createdAt: new Date().toISOString(),
      createdBy: email, // or current user
      updatedAt: new Date().toISOString(),
      updatedBy: email
    };

    // 🧩 Append JSON strings
    // ResumeDetail fields
    formData.append("CandidateName", form.candidateName);
    formData.append("ContactNumber", form.contactNumber);
    formData.append("Email", form.email);
    formData.append("Qualification", form.qualification);
    formData.append("Passout", form.passout);
    formData.append("ExperienceType", form.experienceType);
    formData.append("Skills", form.skills);
    formData.append("LocationPreference", form.locationPreference);
    formData.append("WillingToRelocate", form.willingToRelocate);
    formData.append("CreatedBy", email);
    formData.append("UpdatedBy", email);

    // Resume file
    if (!form.resumeNotAvailable && form.resumeFile) {
      formData.append("resumeFile", form.resumeFile);
      formData.append("resumeFilePath", form.resumeFilePath || "");

    } /*else {
      formData.append("resumeFile", new File([""], "placeholder.txt", { type: "text/plain" }));
    }*/
    //formData.append("resumeFile", form.resumeFile || "");

    // ExperienceDetail fields
    formData.append("ExperienceType", form.experienceType);

    if (form.experienceType === "Experience") {
      formData.append("Designation", form.designation);
      formData.append("CurrentCompany", form.currentCompany);
      formData.append("NoticePeriod", form.noticePeriod);
      //formData.append("Notes", form.notes);
      formData.append("YearsOfExperience", form.yearsOfExperience);
      formData.append("CurrentCTC", form.currentCTC);
      formData.append("ExpectedCTC", form.expectedCTC);
    }


    // StatusUpdate fields
    formData.append("ApplicationStatus", form.applicationStatus);
    formData.append("JobRoleReferredTo", form.jobRoleReferredTo);
    formData.append("CompanyReferredTo", form.companyReferredTo);
    formData.append("LocationOffered", form.locationOffered);
    formData.append("OfferLetterStatus", form.offerLetterStatus || "NA");
    formData.append("SelectedJobPortal", form.selectedJobPortal);
    formData.append("InterviewDate", form.interviewDate || "");
    formData.append("DOJDate", form.dojDate || "");
    formData.append("Notes", form.notes || "NA");
    formData.append("CreatedAt", new Date().toISOString());
    formData.append("UpdatedAt", new Date().toISOString());



    try {
      const response = await fetch("http://localhost:5080/api/ResumeDetails/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      console.log(result);
      if (result.success) {
        alert("All details uploaded successfully!");
        setForm(initialFormState);
        window.scrollTo({ top: 0, behavior: "smooth" });

      } else {
        alert("Upload failed: " + result.message);
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("Server error during upload.");
    }


    console.log("Form state before submit:", form);


  };

  return (
    <div className="profile-form" >
      <form onSubmit={handleSubmit}>
        <h2>Candidate Profile</h2>

        
          <StatusTimeline statusHistory={statusHistory} />
        

        <div className="form-sections-container">

          <div className="form-row">
            <div className="form-section resume-section">
              <h3 className="section-header">Resume Details</h3>



              <div className="form-group">
                <label>Contact Number:</label>
                <input name="contactNumber" value={form.contactNumber} onChange={handleChange} required />
                {form.contactNumber !== '' && isContactValid && <span className="contact-icon">✅</span>}
                {form.contactNumber !== '' && contactError && !isContactValid && <span className="contact-icon">❌</span>}
                {form.contactNumber !== '' && contactError && <div className="error">{contactError}</div>}
                
              </div>

              <div className="form-group">
                <label>Candidate Name:</label>
                <input name="candidateName" value={form.candidateName} onChange={handleChange} required disabled={!isContactValid} />
              </div>



              <div className="form-group">
                <label>Qualification:</label>
                <input name="qualification" value={form.qualification} onChange={handleChange} required disabled={!isContactValid} />
              </div>

              <div className="form-group">
                <label>Passout:</label>
                <input name="passout" value={form.passout} onChange={handleChange} required disabled={!isContactValid} />
              </div>



              <div className="form-group">
                <label>Fresher/Experience:</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="experienceType" value="Fresher" checked={form.experienceType === 'Fresher'} onChange={handleRadioChange} disabled={!isContactValid} /> Fresher
                  </label>
                  <label>
                    <input type="radio" name="experienceType" value="Experience" checked={form.experienceType === 'Experience'} onChange={handleRadioChange} disabled={!isContactValid} /> Experience
                  </label>
                </div>
              </div>

              {form.experienceType === 'Experience' && (
                <>
                  <div className="form-group">
                    <label>Years of Experience:</label>
                    <input name="yearsOfExperience" type="number" value={form.yearsOfExperience} onChange={handleChange} required disabled={!isContactValid} />
                  </div>

                  <div className="form-group">
                    <label>Current Designation:</label>
                    <input name="designation" value={form.designation} onChange={handleChange} required disabled={!isContactValid} />
                  </div>

                  <div className="form-group">
                    <label>Current Company:</label>
                    <input name="currentCompany" value={form.currentCompany} onChange={handleChange} required disabled={!isContactValid} />
                  </div>
                  <div className="form-group">
                    <label>Notice Period:</label>
                    <select name="noticePeriod" value={form.noticePeriod} onChange={handleChange} required disabled={!isContactValid}>
                      <option value="">Select</option>
                      <option value="Immediate">Immediate</option>
                      <option value="15 Days">15 Days</option>
                      <option value="30 Days">30 Days</option>
                      <option value="60 Days">60 Days</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Current CTC (LPA):</label>
                    <input name="currentCTC" type="number" value={form.currentCTC} onChange={handleChange} disabled={!isContactValid} />
                  </div>

                  <div className="form-group">
                    <label>Expected CTC (LPA):</label>
                    <input name="expectedCTC" type="number" value={form.expectedCTC} onChange={handleChange} disabled={!isContactValid} />
                  </div>
                </>
              )}
              <div className="form-group">
                <label>Skills / Technologies:</label>
                <input name="skills" value={form.skills} onChange={handleChange} disabled={!isContactValid} />
              </div>
              <div className="form-group">

                <label>
                  <input
                    type="checkbox"
                    checked={form.resumeNotAvailable}
                    onChange={(e) =>
                      setForm({ ...form, resumeNotAvailable: e.target.checked, resumeFile: null })
                    }
                  />
                  Resume not available
                </label>
              </div>

              <div className="form-group">
                <label>Resume Upload:</label>
                <input name="resumeFile" type="file" accept=".pdf,.doc,.docx" onChange={handleChange} disabled={!isContactValid} />
              </div>

              <div className="form-group">
                <label>Location Preference:</label>
                <input name="locationPreference" value={form.locationPreference} onChange={handleChange} required disabled={!isContactValid} />
              </div>
              <div className="form-group">
                <label>
                  <input type="checkbox" name="willingToRelocate" checked={form.willingToRelocate} onChange={handleChange} disabled={!isContactValid} />
                  Willing to Relocate
                </label>
              </div>



              <div className="form-group">
                <label>Email ID:</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required disabled={!isContactValid} />
              </div>
            </div>

          </div>
          <div className="form-row">
            <div className="form-section profile-section">
              <h3 className="section-header">Status In NFINITY Record </h3>

              <div className="form-group">
                <label>Job Role Refer To:</label>
                <input name="jobRoleReferredTo" value={form.jobRoleReferredTo} onChange={handleChange} required disabled={!isContactValid} />
              </div>

              <div className="form-group">
                <label>Company Name:</label>
                <input name="companyReferredTo" value={form.companyReferredTo} onChange={handleChange} required disabled={!isContactValid} />
              </div>



              <div className="form-group">
                <label>Location:</label>
                <input name="locationOffered" value={form.locationOffered} onChange={handleChange} required disabled={!isContactValid} />
              </div>

              <div className="form-group">
                <label>Application Status:</label>
                <select name="applicationStatus" value={form.applicationStatus} onChange={handleChange} required disabled={!isContactValid}>
                  <option value="">Select Status</option>
                  {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>



              <div className="form-group">
                <label>Interview Scheduled Date:</label>
                <input name="interviewDate" type="date" value={form.interviewDate} onChange={handleChange} disabled={form.applicationStatus !== 'Interview Scheduled'} />
              </div>

              <div className="form-group">
                <label>Candidate DOJ:</label>
                <input name="dojDate" type="date" value={form.dojDate} onChange={handleChange} disabled={form.applicationStatus !== 'Offer Accepted - Joined'} />
              </div>



              <div className="form-group">
                <label>Offer Letter Status:</label>
                <input name="offerLetterStatus" value={form.offerLetterStatus} onChange={handleChange} disabled={!isContactValid} />
              </div>

              <div className="form-group">
                <label>Selected JobPortal:</label>
                <input name="selectedJobPortal" value={form.selectedJobPortal} onChange={handleChange} disabled={!isContactValid} />
              </div>



              <div className="form-group" style={{ width: '100%' }}>
                <label>Notes:</label>
                <textarea name="notes" value={form.notes} onChange={handleChange} disabled={!isContactValid} />
              </div>
            </div>
          </div>
        </div>
        <div className="form-actions" style={{ marginTop: '1rem' }}>
          <button type="submit" className="btn btn-primary">
            Submit
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ marginLeft: '0.5rem' }}
            onClick={handleCancel}
          >
            Cancel
          </button>
        </div>


      </form>

      {submitted && <div className="submission-animation">🎉 Profile submitted successfully!</div>}

      {showPopup && popupCandidates.length > 0 && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h3>Existing Candidate Records</h3>
            <form>
              {popupCandidates.flatMap((candidate, candidateIndex) =>
                candidate.statusUpdates?.$values?.map((status, statusIndex) => {
                  const radioIndex = `${candidateIndex}-${statusIndex}`; // unique key

                  return (
                    <label key={radioIndex} style={{ display: 'block', marginBottom: '15px' }}>
                      <input
                        type="radio"
                        name="candidateSelect"
                        value={radioIndex}
                        checked={selectedCandidateIndex === radioIndex}
                        onChange={() => setSelectedCandidateIndex(radioIndex)}
                      />
                      <div style={{ marginLeft: '10px' }}>
                        <strong>{candidate.candidateName}</strong> | {candidate.email}
                        <div style={{ marginLeft: '20px', fontSize: '0.9em', marginTop: '5px' }}>
                          <strong>{status.jobRoleReferredTo}</strong> at {status.companyReferredTo} — {status.applicationStatus}
                        </div>
                      </div>
                    </label>
                  );
                })
              )}
            </form>
            <button onClick={handleEditExisting}>Use Selected</button>
            <button onClick={() => setShowPopup(false)}>Cancel</button>
          </div>
        </div>
      )}




    </div>

  );
}
export default CandidateProfileForm;