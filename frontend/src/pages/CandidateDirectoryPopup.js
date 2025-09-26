import React, { useState, useEffect } from 'react';
import './CandidateDirectoryPopup.css'; // Optional: create this for scoped styling
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; // ✅ This is the missing piece

import * as XLSX from 'xlsx';


const CandidateDirectoryPopup = ({ candidate, onClose }) => {
    const [activeTab, setActiveTab] = useState('basic');
    const [showNotes, setShowNotes] = useState(false);

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = 'auto'; };
    }, []);

    const renderTabContent = () => {
        switch (activeTab) {
            case 'basic':
                return (
                    <div>
                        <p><strong>Name:</strong> {candidate.candidateName}</p>
                        <p><strong>Email:</strong> {candidate.email}</p>
                        <p><strong>Contact:</strong> {candidate.contactNumber}</p>
                        <p><strong>Qualification:</strong> {candidate.qualification}</p>
                        <p><strong>Passout:</strong> {candidate.passout}</p>
                        <p><strong>Experience Type:</strong> {candidate.experienceType}</p>
                        <p><strong>Skills:</strong> {candidate.skills}</p>
                        <p><strong>Resume File:</strong> {candidate.resumeFilePath || 'N/A'}</p>
                        <p><strong>Location Preference:</strong> {candidate.locationPreference}</p>
                        <p><strong>Willing to Relocate:</strong> {candidate.willingToRelocate ? 'Yes' : 'No'}</p>
                        <p><strong>Created At:</strong> {new Date(candidate.createdAt).toLocaleString()}</p>
                        <p><strong>Created By:</strong> {candidate.createdBy}</p>
                        <p><strong>Updated At:</strong> {new Date(candidate.updatedAt).toLocaleString()}</p>
                        <p><strong>Updated By:</strong> {candidate.updatedBy}</p>
                    </div>
                );

            case 'status':
                const statusArray = Array.isArray(candidate?.statusUpdates)
                    ? candidate.statusUpdates
                    : [];

                return (
                    <div>
                        {statusArray.length > 0 ? (
                            statusArray.map((update, idx) => (
                                <div key={idx} className="status-block">
                                    <p><strong>Status:</strong> {update.applicationStatus}</p>
                                    <p><strong>Role Referred:</strong> {update.jobRoleReferredTo}</p>
                                    <p><strong>Company Referred:</strong> {update.companyReferredTo}</p>
                                    <p><strong>Location Offered:</strong> {update.locationOffered}</p>
                                    <p><strong>Offer Letter Status:</strong> {update.offerLetterStatus}</p>
                                    <p><strong>Job Portal:</strong> {update.selectedJobPortal}</p>
                                    <p><strong>Interview Date:</strong> {update.interviewDate ? new Date(update.interviewDate).toLocaleDateString() : 'N/A'}</p>
                                    <p><strong>Date of Joining:</strong> {update.dojDate ? new Date(update.dojDate).toLocaleDateString() : 'N/A'}</p>
                                    <button onClick={() => setShowNotes(prev => !prev)}>
                                        {showNotes ? 'Hide Notes' : 'Show Notes'}
                                    </button>
                                    {showNotes && <p><strong>Notes:</strong> {update.notes || 'N/A'}</p>}
                                    <p><strong>Created At:</strong> {new Date(update.createdAt).toLocaleString()}</p>
                                    <p><strong>Created By:</strong> {update.createdBy}</p>
                                    <p><strong>Updated At:</strong> {new Date(update.updatedAt).toLocaleString()}</p>
                                    <p><strong>Updated By:</strong> {update.updatedBy}</p>
                                    <hr />
                                </div>
                            ))
                        ) : (
                            <p>No status updates available.</p>
                        )}
                    </div>
                );

            case 'experience':
                const exp = candidate.experienceDetail;
                return exp ? (
                    <div>
                        <p><strong>Designation:</strong> {exp.designation}</p>
                        <p><strong>Current Company:</strong> {exp.currentCompany}</p>
                        <p><strong>Years of Experience:</strong> {exp.yearsOfExperience}</p>
                        <p><strong>Notice Period:</strong> {exp.noticePeriod}</p>
                        <p><strong>Current CTC:</strong> {exp.currentCTC ? `₹${exp.currentCTC}` : 'N/A'}</p>
                        <p><strong>Expected CTC:</strong> {exp.expectedCTC ? `₹${exp.expectedCTC}` : 'N/A'}</p>
                    </div>
                ) : <p>No experience details available.</p>;

            default:
                return null;
        }
    };

    /*const renderTabContent = () => {
        switch (activeTab) {
            case 'basic':
                return (
                    <div>
                        <p><strong>Name:</strong> {candidate.candidateName}</p>
                        <p><strong>Email:</strong> {candidate.email}</p>
                        <p><strong>Contact:</strong> {candidate.contactNumber}</p>
                        <p><strong>Location:</strong> {candidate.locationPreference}</p>
                    </div>
                );
            case 'status':
                return (
                    <div>
                        {candidate.statusUpdates?.map((update, idx) => (
                            <div key={idx} className="status-block">
                                <p><strong>Status:</strong> {update.applicationStatus}</p>
                                <p><strong>Role:</strong> {update.jobRoleReferredTo}</p>
                                <p><strong>Company:</strong> {update.companyReferredTo}</p>
                                <button onClick={() => setShowNotes(prev => !prev)}>
                                    {showNotes ? 'Hide Notes' : 'Show Notes'}
                                </button>
                                {showNotes && <p><strong>Notes:</strong> {update.notes || 'N/A'}</p>}
                            </div>
                        ))}
                    </div>
                );
            case 'experience':
                return candidate.experienceDetail ? (
                    <div>
                        <p><strong>Designation:</strong> {candidate.experienceDetail.designation}</p>
                        <p><strong>Company:</strong> {candidate.experienceDetail.currentCompany}</p>
                        <p><strong>Years:</strong> {candidate.experienceDetail.yearsOfExperience}</p>
                    </div>
                ) : <p>No experience details available.</p>;
            default:
                return null;
        }
    };*/

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(14);
        doc.text('Candidate Details', 14, 20);

        const rows = [
            ['Name', candidate.candidateName],
            ['Email', candidate.email],
            ['Contact', candidate.contactNumber],
            ['Location', candidate.locationPreference],
            ['Experience', candidate.experienceDetail ? candidate.experienceDetail.yearsOfExperience : 'N/A'],
            ['Designation', candidate.experienceDetail ? candidate.experienceDetail.designation : 'N/A'],
            ['Company', candidate.experienceDetail ? candidate.experienceDetail.currentCompany : 'N/A'],
            ['Years of Experience', candidate.experienceDetail ? candidate.experienceDetail.yearsOfExperience : 'N/A'],

        ];

        if (candidate.experienceDetail) {
            rows.push(['Designation', candidate.experienceDetail.designation]);
            rows.push(['Company', candidate.experienceDetail.currentCompany]);
            rows.push(['Years of Experience', candidate.experienceDetail.yearsOfExperience]);
        }

        autoTable(doc, {
            startY: 30,
            head: [['Field', 'Value']],
            body: rows,
            theme: 'grid',
            styles: {
                fontSize: 11,
                cellPadding: 4
            },
            headStyles: {
                fillColor: [25, 118, 210],
                textColor: 255,
                fontStyle: 'bold'
            }
        });

        doc.save(`${candidate.candidateName}_Profile.pdf`);
    };

    const handleExportExcel = () => {
        const data = {
            Name: candidate.candidateName,
            Email: candidate.email,
            Contact: candidate.contactNumber,
            Location: candidate.locationPreference,
            ...(candidate.experienceDetail && {
                Designation: candidate.experienceDetail.designation,
                Company: candidate.experienceDetail.currentCompany,
                YearsOfExperience: candidate.experienceDetail.yearsOfExperience
            })
        };

        const worksheet = XLSX.utils.json_to_sheet([data]);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Candidate Info');

        XLSX.writeFile(workbook, `${candidate.candidateName}_Profile.xlsx`);
    };

    return (
        <div className="popup-overlay">
            <div className="popup-content">
                <button className="popup-close" onClick={onClose}>×</button>

                <div className="tab-buttons">
                    <button onClick={() => setActiveTab('basic')}>Basic Info</button>
                    <button onClick={() => setActiveTab('status')}>Status Updates</button>
                    <button onClick={() => setActiveTab('experience')}>Experience</button>
                </div>

                <div className="tab-content">
                    {renderTabContent()}
                </div>

                <div className="export-actions">
                    <button className="export-btn" onClick={handleExportPDF}>Export to PDF</button>
                    <button className="export-btn" onClick={handleExportExcel}>Export to Excel</button>
                </div>

            </div>
        </div>
    );
};

export default CandidateDirectoryPopup;