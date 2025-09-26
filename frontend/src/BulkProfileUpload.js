import React, { useState } from 'react';
import * as XLSX from 'xlsx';



function BulkProfileUpload({ adminEmail, onUpload }) {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setSummary(null);
    setError('');
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setSummary(null);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);
      // Convert Excel date numbers to YYYY-MM-DD strings
      function excelDateToString(excelDate) {
        if (typeof excelDate === 'number') {
          // Excel date: days since 1899-12-30
          const date = new Date(Math.round((excelDate - 25569) * 86400 * 1000));
          // Adjust for Excel's time zone bug
          const iso = date.toISOString().slice(0, 10);
          return iso;
        }
        return excelDate;
      }
      const mapped = json.map(row => ({
        ...row,
        Date: excelDateToString(row.Date),
        InterviewDate: excelDateToString(row.InterviewDate),
        Passout: row.Passout !== undefined ? String(row.Passout) : '',
        ContactNumber: row.ContactNumber !== undefined ? String(row.ContactNumber) : '',
        UpdatedBy: adminEmail,
      }));
      const response = await fetch('http://localhost:5080/api/profile/bulk-upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Email': adminEmail,
        },
        body: JSON.stringify(mapped),
      });
      const result = await response.json();
      if (response.ok && result.success) {
        setSummary({ count: mapped.length, message: result.message });
        if (onUpload) onUpload();
      } else {
        setError(result.message || 'Bulk upload failed.');
      }
    } catch (err) {
      setError('Error reading or uploading file.');
    }
    setLoading(false);
  };

  return (
    <div style={{ margin: '2rem 0', padding: 20, border: '1px solid #1976d2', borderRadius: 8 }}>
      <h3>Bulk Upload Candidate Profiles (Excel)</h3>
      <input type="file" accept=".xlsx,.xls" onChange={handleFileChange} />
      <button onClick={handleUpload} disabled={!file || loading} style={{ marginLeft: 12 }}>
        {loading ? 'Uploading...' : 'Upload'}
      </button>
      {summary && (
        <div style={{ marginTop: 16, color: '#388e3c', fontWeight: 500 }}>
          Uploaded {summary.count} profiles. {summary.message}
        </div>
      )}
      {error && (
        <div style={{ marginTop: 16, color: '#d32f2f', fontWeight: 500 }}>{error}</div>
      )}
      <div style={{ fontSize: 13, color: '#555', marginTop: 8 }}>
        <b>Note:</b> The Excel file should have columns matching the candidate profile fields (e.g., CandidateName, JobTitle, CompanyName, etc).
      </div>
      <button style={{ marginTop: 20 }} onClick={onUpload}>Back to Profile List</button>
    </div>
  );
}

export default BulkProfileUpload;
