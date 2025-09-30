// Dashboard.js

import React, { useState, useEffect, useMemo } from 'react';
import './Dashboard.css';
import {
  Container,
  Paper,
  Box,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer
} from '@mui/material';

// initial statuses (minus the excluded ones)
const initialStatusOptions = [
  'No Response',
  'Disconnected the Call',
  'Interested - Pending',
  'CV - Submitted to HR',
  'Interview Scheduled',
  'Shortlisted',
  'Offer Accepted - Joined',
  'Offer Accepted - Not Joined',
  'Rejected by HR',
  'Not Interested'
];

// statuses to EXCLUDE from follow-up dashboard
const EXCLUDED_STATUSES = [
  'No Response',
  'Disconnected the Call',
  'Rejected by HR',
  'Not Interested'
];

export default function Dashboard({ email: userEmail, isAdmin }) {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading]   = useState(true);

  // filter / search state
  const [searchText, setSearchText]     = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate]       = useState('');
  const [endDate, setEndDate]           = useState('');
const [message, setMessage] = useState(null);
console.log('Dashboard userEmail prop:', userEmail);

// 1) Derive a single, safe email value once
  const [currentEmail] = useState(() => {
    // either use the prop or fall back to localStorage
    const raw = userEmail || localStorage.getItem('userEmail') || '';
    try {
      // if it’s a JSON-stringified value, parse it…
      return JSON.parse(raw);
    } catch {
      // …otherwise just return the raw string
      return raw;
    }
  });

// 2) Main effect: validate email then fetch profiles
  useEffect(() => {
    // if there’s no email, bail out
    if (!currentEmail) {
      setMessage({ type: 'error', text: 'Missing user email. Please log in.' });
      setLoading(false);
      return;
    }

    // fetch by email
    async function fetchProfiles() {
      try {
        const res = await fetch(
          `http://localhost:5080/api/ResumeDetails/by-email?email=${encodeURIComponent(
            currentEmail
          )}`
        );
        const data = await res.json();

        // normalize whatever shape the API returns
        const rawList = Array.isArray(data.records?.$values)
          ? data.records.$values
          : Array.isArray(data.records)
          ? data.records
          : [];

        const normalized = rawList.map((profile) => ({
          ...profile,
          experienceDetail: profile.experienceDetail || {},
          statusUpdates: Array.isArray(profile.statusUpdates?.$values)
            ? profile.statusUpdates.$values
            : profile.statusUpdates || [],
        }));

        setProfiles(normalized);
      } catch (err) {
        console.error('Fetch error:', err);
        setMessage({ type: 'error', text: 'Failed to load profiles.' });
      } finally {
        setLoading(false);
      }
    }

    fetchProfiles();
  }, [currentEmail]);


console.log('Current email used for fetch:', currentEmail);



  /*let userEmailTemp = '';
    try {
      const userEmailRaw = userEmail || localStorage.getItem('userEmail');
      console.log('Raw userEmail from localStorage-userEmailRaw:', userEmailRaw);
      const parsed = JSON.parse(userEmailRaw);
      
      //userEmailTemp = typeof parsed === 'string' ? parsed : parsed?.candidateEmail || '';
      userEmailTemp = typeof parsed === 'string' ? parsed : parsed?.userEmailRaw || '';
      userEmailTemp=userEmailRaw;
      console.log('User email:', userEmailTemp);
    } catch (err) {
      console.warn('Failed to parse userEmail from localStorage:', err);
    }
    console.log('User email:', userEmailTemp);
    useEffect(() => {
      if (!userEmailTemp) {
        setMessage({ type: 'error', text: 'Missing user email. Please log in.' });
        setLoading(false);
        return;
      }
    }, [userEmailTemp]);
    console.log('User email after effect:', userEmailTemp);*/

  // 1) Fetch & normalize on mount
 /* useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const res  = await fetch(
          `http://localhost:5080/api/ResumeDetails/by-email?email=${userEmailTemp}`
        );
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
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, [userEmail]);*/

  // 2) Build & filter the flat follow-up list by interviewDate
  // inside Dashboard component

const followUps = useMemo(() => {
  // 30-day cutoff
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);

  // Flatten and stamp each update with Date objects
  const all = profiles.flatMap(profile =>
    (profile.statusUpdates || []).map(s => {
      const rawUpdated = s.UpdatedAt || s.updatedAt;
      const rawCreated = s.CreatedAt || s.createdAt;
      const updatedAtDate = rawUpdated ? new Date(rawUpdated) : null;
      const createdAtDate = rawCreated ? new Date(rawCreated) : null;
      return {
        ...s,
        candidateName: profile.candidateName,
        // pick updatedAtDate if available, else createdAtDate
        dateToUse: updatedAtDate || createdAtDate
      };
    })
  );

  return all
    // drop any with no valid date
    .filter(s => s.dateToUse instanceof Date && !isNaN(s.dateToUse))

    // exclude unwanted statuses
    .filter(s => !EXCLUDED_STATUSES.includes(s.applicationStatus))

    // only keep last 30 days by dateToUse
    .filter(s => s.dateToUse >= cutoff)

    // live search filter
    .filter(s => {
      if (!searchText) return true;
      const q = searchText.toLowerCase();
      return (
        s.candidateName.toLowerCase().includes(q) ||
        s.companyReferredTo.toLowerCase().includes(q) ||
        s.jobRoleReferredTo.toLowerCase().includes(q)
      );
    })

    // status dropdown filter
    .filter(s => (statusFilter ? s.applicationStatus === statusFilter : true))

    // custom From/To on dateToUse
    .filter(s => {
      if (startDate) {
        const from = new Date(startDate);
        if (s.dateToUse < from) return false;
      }
      if (endDate) {
        const to = new Date(endDate);
        to.setHours(23, 59, 59, 999);
        if (s.dateToUse > to) return false;
      }
      return true;
    })

    // newest first
    .sort((a, b) => b.dateToUse - a.dateToUse);
}, [profiles, searchText, statusFilter, startDate, endDate]);

  // 3) Group by applicationStatus for easy scanning
  const grouped = useMemo(() => {
    return followUps.reduce((acc, fu) => {
      acc[fu.applicationStatus] = acc[fu.applicationStatus] || [];
      acc[fu.applicationStatus].push(fu);
      return acc;
    }, {});
  }, [followUps]);

  // helpers
  const fmtDate = iso => (iso ? new Date(iso).toLocaleDateString() : '—');
  const fmtDateTime = dt =>
    dt ? dt.toLocaleDateString() + ' ' + dt.toLocaleTimeString([], {
      hour: '2-digit', minute: '2-digit'
    }) : '—';

  return (
    <Container className="dashboardContainer" maxWidth="lg" sx={{ mt: 4 }}>
      <Paper className="dashboardPaper" elevation={3}>
        <Box p={3}>
          <Typography className="dashboardTitle" variant="h5" gutterBottom>
            Follow-Up Dashboard (Last 30 Days)
          </Typography>

          {/* Filters / Search */}
          <Box className="filterGroup" display="flex" gap={2} flexWrap="wrap" mb={3}>
            <TextField className="filterField"
              label="Search"
              placeholder="Candidate, Company, Role…"
              size="small"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
            />

            <FormControl className="filterField" size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <MenuItem value=""><em>All Statuses</em></MenuItem>
                {initialStatusOptions
                  .filter(s => !EXCLUDED_STATUSES.includes(s))
                  .map(opt => (
                    <MenuItem key={opt} value={opt}>
                      {opt}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>

            <TextField className="filterField"
              label="From"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
            />

            <TextField className="filterField"
              label="To"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
            />
          </Box>

          {/* Table */}
          {loading ? (
            <Typography>Loading follow-up data…</Typography>
          ) : followUps.length === 0 ? (
            <Typography>No recent follow-ups to display.</Typography>
          ) : (
            <TableContainer className="dashboardTableContainer" component={Paper}>
              <Table className="dashboardTable">
                <TableHead>
                  <TableRow className="groupHeaderRow">
                    <TableCell>Candidate</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Company</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Interview Date</TableCell>
                    <TableCell>Last Updated</TableCell>
                    <TableCell>Notes</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {Object.entries(grouped).map(([status, items]) => (
                    <React.Fragment key={status}>
                      <TableRow>
                        <TableCell colSpan={8} sx={{ backgroundColor: '#f0f0f0' }}>
                          <Typography variant="subtitle1">
                            {status} ({items.length})
                          </Typography>
                        </TableCell>
                      </TableRow>

                      {items.map(fu => (
                        <TableRow key={`${fu.resumeId}-${fu.statusId}`}>
                          <TableCell data-label="Candidate">{fu.candidateName}</TableCell>
                          <TableCell data-label="Status">{fu.applicationStatus}</TableCell>
                          <TableCell data-label="Company">{fu.companyReferredTo}</TableCell>
                          <TableCell data-label="Role">{fu.jobRoleReferredTo}</TableCell>
                          <TableCell data-label="Location">{fu.locationOffered}</TableCell>
                          <TableCell data-label="Interview Date">{fmtDate(fu.interviewDate)}</TableCell>
                          <TableCell data-label="Last Updated">{fmtDateTime(fu.updatedAtDate)}</TableCell>
                          <TableCell data-label="Notes">{fu.notes || '—'}</TableCell>
                        </TableRow>
                      ))}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Paper>
    </Container>
  );
}