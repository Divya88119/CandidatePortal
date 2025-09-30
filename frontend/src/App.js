import { useState } from 'react';
import {
  FaTachometerAlt,
  FaUsers,
  FaUserPlus,
  FaSearch,
  FaUpload,
  FaSignOutAlt
} from 'react-icons/fa';
import UserStatusBar from './components/UserStatusBar.js';
import './App.css';

import LoginPage from './LoginPage.js';
import CandidateProfileForm from './CandidateProfileForm.js';
import BulkProfileUpload from './BulkProfileUpload.js';
import ProfileTable from './ProfileTable.js';
import AdminAddLoginForm from './AdminAddLoginForm.js';
import Dashboard from './Dashboard.js';
import CandidatePage from './pages/CandidatePage.js';
import ManageUsers from './pages/ManageUsers.js';  


import logo from './logo.png';

function App() {
  const [loggedIn, setLoggedIn]           = useState(false);
  const [email, setEmail]                 = useState('');
  const [isAdmin, setIsAdmin]             = useState(false);

  // which panel to show
  const [showDashboard, setShowDashboard]     = useState(true);
  const [showStatusFilter, setShowStatusFilter] = useState(false);
  const [showProfileList, setShowProfileList]   = useState(false);
  const [showBulkUpload, setShowBulkUpload]     = useState(false);
  const [showAdminAdd, setShowAdminAdd]         = useState(false); 
  const [showManageUsers, setShowManageUsers]   = useState(false);  // <-- new

  if (!loggedIn) {
    return (
      <LoginPage
        onLogin={(userEmail, adminFlag) => {
          setLoggedIn(true);
          setEmail(userEmail);
          setIsAdmin(adminFlag);
        }}
      />
    );
  }
  const resetViews = () => {
    setShowDashboard(false);
    setShowStatusFilter(false);
    setShowProfileList(false);
    setShowBulkUpload(false);
    setShowAdminAdd(false);
    setShowManageUsers(false);
  };


  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <div
        className="sidebar"
        style={{
          width: '240px',
          background: '#fff',
          padding: '1.5rem',
          borderRight: '1px solid #e0e0e0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.5rem',
          boxShadow: '2px 0 5px rgba(0,0,0,0.05)'
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <img src={logo} alt="Logo" style={{ height: '70px', marginBottom: '.5rem' }} />
          <h2 style={{ fontSize: '1.2rem', margin: 0, color: '#1976d2' }}>
            Candidate Portal
          </h2>
        </div>

        <UserStatusBar email={email} isAdmin={isAdmin} showSettings />

        <button
          className={`nav-btn${showDashboard ? ' active' : ''}`}
          onClick={() => {
            setShowDashboard(true);
            setShowStatusFilter(false);
            setShowProfileList(false);
            setShowBulkUpload(false);
            setShowAdminAdd(false);
            setShowManageUsers(false);
          }}
        >
          <FaTachometerAlt className="nav-icon" />
          Dashboard
        </button>

        <button
          className={`nav-btn${showStatusFilter ? ' active' : ''}`}
          onClick={() => {
            setShowStatusFilter(true);
            setShowDashboard(false);
            setShowProfileList(false);
            setShowBulkUpload(false);
            setShowAdminAdd(false);
            setShowManageUsers(false);
          }}
        >
          <FaUsers className="nav-icon" />
          Candidate Directory
        </button>

        <button
          className={`nav-btn${!showStatusFilter && !showDashboard ? ' active' : ''}`}
          onClick={() => {
            setShowStatusFilter(false);
            setShowDashboard(false);
            setShowProfileList(false);
            setShowBulkUpload(false);
            setShowAdminAdd(false);
            setShowManageUsers(false);
          }}
        >
          <FaUserPlus className="nav-icon" />
          Add Candidate
        </button>

        <button
          className={`nav-btn${showProfileList ? ' active' : ''}`}
          onClick={() => {
            setShowProfileList(true);
            setShowDashboard(false);
            setShowStatusFilter(false);
            setShowBulkUpload(false);
            setShowAdminAdd(false);
            setShowManageUsers(false);
          }}
        >
          <FaSearch className="nav-icon" />
          Look Up Candidate
        </button>

        {isAdmin && (
          <>
            <button
              className={`nav-btn upload-btn${showBulkUpload ? ' active' : ''}`}
              onClick={() => {
                setShowBulkUpload(true);
                setShowDashboard(false);
                setShowStatusFilter(false);
                setShowProfileList(false);
                setShowAdminAdd(false);
                setShowManageUsers(false);
              }}
            >
              <FaUpload className="nav-icon" />
              Upload
            </button>

            {/* New “Add Admin” button */}
            <button
              className={`nav-btn${showAdminAdd ? ' active' : ''}`}
              onClick={() => {
                setShowAdminAdd(true);
                setShowDashboard(false);
                setShowStatusFilter(false);
                setShowProfileList(false);
                setShowBulkUpload(false);
                setShowManageUsers(false);
              }}
            >
              <FaUserPlus className="nav-icon" />
              Add - Admin/User
            </button>

            <button
              className={`nav-btn${showManageUsers ? ' active' : ''}`}
              onClick={() => {
                resetViews();
                setShowManageUsers(true);
              }}
            >
              <FaUsers className="nav-icon" />
              Manage Users
            </button>  
          </>
        )}

              
        


        <button
          className="nav-btn logout-btn"
          onClick={() => {
            setLoggedIn(false);
            setEmail('');
            setIsAdmin(false);
            setShowDashboard(true);
            setShowStatusFilter(false);
            setShowProfileList(false);
            setShowBulkUpload(false);
            setShowAdminAdd(false);
          }}
        >
          <FaSignOutAlt className="nav-icon" />
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '2rem' }}>
        {showBulkUpload ? (
          <BulkProfileUpload
            adminEmail={email}
            onUpload={() => setShowBulkUpload(false)}
          />
        ) : showDashboard ? (
          <Dashboard email={email} isAdmin={isAdmin} />
        ) : showStatusFilter ? (
          <CandidatePage />
        ) : showAdminAdd ? (
          <AdminAddLoginForm
            adminEmail={email}
            onDone={() => setShowAdminAdd(false)}
          />
          ) : showManageUsers ? (
    <ManageUsers adminEmail={email} />

        ) : showProfileList ? (
          <ProfileTable candidateEmail={email} />
        ) : (
          <CandidateProfileForm
            key={Date.now()}
            email={email}
          />
        )}
      </div>
    </div>
  );
}

export default App;