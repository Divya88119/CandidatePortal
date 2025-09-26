//import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { FaTachometerAlt, FaUsers, FaUserPlus, FaSearch, FaUpload, FaSignOutAlt } from 'react-icons/fa';
import UserStatusBar from './components/UserStatusBar.js'; // adjust path if needed
import CandidatePopup from './components/CandidatePopup.js';
//import { ThemeProvider } from './context/ThemeContext';
//import CandidateTable from './components/CandidateTable/CandidateTable';
//import { NotificationProvider } from './context/NotificationContext.tsx';
//import { NotificationProvider } from './context/NotificationContext.tsx';
//import { BrowserRouter } from 'react-router-dom';




import './App.css';
import LoginPage from './LoginPage.js';
import CandidateProfileForm from './CandidateProfileForm.js';
import { useState } from 'react';

//import ProfileStatusFilter from './ProfileStatusFilter.js';
import BulkProfileUpload from './BulkProfileUpload.js';
import ProfileTable from './ProfileTable.js';
import AdminAddLoginForm from './AdminAddLoginForm.js';
import Dashboard from './Dashboard.js';
import CandidatePage from './pages/CandidatePage.js';
import CandidateDirectoryPopup from './pages/CandidateDirectoryPopup.js';


import logo from './logo.png';
//import React from 'react';
//import UserStatusBar from './components/UserStatusBar.js';

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showProfileList, setShowProfileList] = useState(false);
  const [showStatusFilter, setShowStatusFilter] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [showDashboard, setShowDashboard] = useState(true);
  //const [showAdminAdd, setShowAdminAdd] = useState(false);

  //{showStatusFilter && <CandidatePage />}


  if (!loggedIn) {
    return <LoginPage onLogin={(userEmail, adminFlag) => { setLoggedIn(true); setEmail(userEmail); setIsAdmin(adminFlag); }} />;
  }

  return (

    <div style={{ display: 'flex', minHeight: '100vh' }}>
  {/* Sidebar Navigation */}
  <div className="sidebar" style={{
    width: '240px',
    background: '#ffffff',
    padding: '1.5rem',
    borderRight: '1px solid #e0e0e0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.5rem',
    boxShadow: '2px 0 5px rgba(0,0,0,0.05)'
  }}
>
    {/* Logo */}
  <div style={{ textAlign: 'center' }}>
    <img src={logo} alt="Logo" style={{ height: '70px', marginBottom: '0.5rem' }} />
    <h2 style={{ fontSize: '1.2rem', margin: 0, color: '#1976d2' }}>Candidate Portal</h2>
  </div>

  {/* Logged-in Info */}
  <div>
  <UserStatusBar email={email} isAdmin={isAdmin} showSettings={true} />
</div>








    <button className={`nav-btn${showDashboard ? ' active' : ''}`} onClick={() => {
  setShowDashboard(true);
  setShowStatusFilter(false);
  setShowProfileList(false);
}}>
  <FaTachometerAlt className="nav-icon" />
  Dashboard
</button>

<button className={`nav-btn${showStatusFilter ? ' active' : ''}`} onClick={() => {
  setShowStatusFilter(true);
  setShowDashboard(false);
  setShowProfileList(false);
}}>
  <FaUsers className="nav-icon" />
  Candidate Directory
</button>

<button className={`nav-btn${!showStatusFilter && !showDashboard ? ' active' : ''}`} onClick={() => {
  setShowStatusFilter(false);
  setShowDashboard(false);
  setShowProfileList(false);
}}>
  <FaUserPlus className="nav-icon" />
  Add Candidate
</button>

<button className={`nav-btn${showProfileList ? ' active' : ''}`} onClick={() => {
  setShowStatusFilter(false);
  setShowDashboard(false);
  setShowProfileList(true);
}}>
  <FaSearch className="nav-icon" />
  Look Up Candidate
</button>

{isAdmin && (
  <button className="nav-btn upload-btn" onClick={() => setShowBulkUpload(true)}>
    <FaUpload className="nav-icon" />
    Upload
  </button>
)}

<button className="nav-btn logout-btn" onClick={() => {
  setLoggedIn(false);
  setEmail('');
  setIsAdmin(false);
  setShowProfileList(false);
  setShowStatusFilter(false);
  setShowBulkUpload(false);
  setShowDashboard(true);
}}>
  <FaSignOutAlt className="nav-icon" />
  Logout
</button>

    
  </div>

  {/* Main Content */}
  <div style={{ flex: 1, padding: '2rem' }}>
    {showBulkUpload ? (
      <BulkProfileUpload adminEmail={email} onUpload={() => setShowBulkUpload(false)} />
    ) : showDashboard ? (
      <Dashboard email={email} isAdmin={isAdmin} />
    ) : showStatusFilter ? (
      <CandidatePage />

    ) : (
      <>
        {isAdmin && <AdminAddLoginForm adminEmail={email} />}
        {showProfileList ? (
          <ProfileTable candidateEmail={email} />
        ) : (
          <CandidateProfileForm key={Date.now()} email={email} />
        )}
      </>
    )}
  </div>

  
</div>
    
    
  );
}

export default App;
