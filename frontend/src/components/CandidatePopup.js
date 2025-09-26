import React from 'react';

const CandidatePopup = ({ candidate, onClose }) => {
  const status = candidate.statusUpdates?.[0];
  const exp = candidate.experienceDetail;

  return (
    <div className="popup-overlay">
      <div className="popup-content">
        <h3>{candidate.candidateName}</h3>
        <p><strong>Email:</strong> {candidate.email}</p>
        <p><strong>Qualification:</strong> {candidate.qualification}</p>
        <p><strong>Passout:</strong> {candidate.passout}</p>
        <p><strong>Skills:</strong> {candidate.skills}</p>
        <p><strong>Resume:</strong> {candidate.resumeFilePath}</p>
        <p><strong>Willing to Relocate:</strong> {candidate.willingToRelocate ? 'Yes' : 'No'}</p>

        {exp && (
          <>
            <h4>Experience Details</h4>
            <p><strong>Years:</strong> {exp.yearsOfExperience}</p>
            <p><strong>Designation:</strong> {exp.designation}</p>
            <p><strong>Company:</strong> {exp.currentCompany}</p>
            <p><strong>Notice Period:</strong> {exp.noticePeriod}</p>
            <p><strong>Current CTC:</strong> ₹{exp.currentCTC}</p>
            <p><strong>Expected CTC:</strong> ₹{exp.expectedCTC}</p>
          </>
        )}

        {status && (
          <>
            <h4>Status Update</h4>
            <p><strong>Application Status:</strong> {status.applicationStatus}</p>
            <p><strong>Job Role:</strong> {status.jobRoleReferredTo}</p>
            <p><strong>Company:</strong> {status.companyReferredTo}</p>
            <p><strong>Location Offered:</strong> {status.locationOffered}</p>
            <p><strong>Offer Letter Status:</strong> {status.offerLetterStatus}</p>
            <p><strong>Interview Date:</strong> {status.interviewDate}</p>
            <p><strong>DOJ Date:</strong> {status.dojDate}</p>
            <p><strong>Notes:</strong> {status.notes}</p>
            <p><strong>Updated By:</strong> {status.updatedBy}</p>
          </>
        )}

        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default CandidatePopup;