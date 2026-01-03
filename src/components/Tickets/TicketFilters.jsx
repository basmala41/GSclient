import React from 'react';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Box from '@mui/material/Box';

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 1, label: 'Closed' },
  { value: 2, label: 'Open' },
  { value: 3, label: 'Running' },
];

const BOOL_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'true', label: 'Yes' },
  { value: 'false', label: 'No' },
];

const TicketFilters = ({ 
  filters, 
  onFilterChange, 
  isAdmin = false,
  users = [],
}) => {
  const handleChange = (key, value) => {
    // Convert empty string to null to remove the filter from query params
    const newValue = value === '' ? null : value;
    onFilterChange({ ...filters, [key]: newValue, page: 1 }); // Reset to page 1 on filter change
  };
console.log(users);
  return (
    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
      {/* Status Filter */}
      <TextField
        select
        label="Status"
        value={filters.status ?? ''}
        onChange={(e) => handleChange('status', e.target.value)}
        size="small"
        sx={{ minWidth: 120 }}
      >
        {STATUS_OPTIONS.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
        ))}
      </TextField>

      {/* User Filter (Admin only) */}
      {isAdmin && users.length > 0 && (
        <TextField
          select
          label="User"
          value={filters.userId ?? ''}
          onChange={(e) => handleChange('userId', e.target.value)}
          size="small"
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All Users</MenuItem>
          {users.map((user) => (
            <MenuItem key={user.id} value={user.id}>{user.name}</MenuItem>
          ))}
        </TextField>
      )}

      {/* Is Taken Filter */}
      <TextField
        select
        label="Is Taken"
        value={filters.isTaken ?? ''}
        onChange={(e) => handleChange('isTaken', e.target.value)}
        size="small"
        sx={{ minWidth: 120 }}
      >
        {BOOL_OPTIONS.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
        ))}
      </TextField>

      {/* Is Approved Filter (Admin only) */}
      {isAdmin && (
        <TextField
          select
          label="Is Approved"
          value={filters.isAdminApprove ?? ''}
          onChange={(e) => handleChange('isAdminApprove', e.target.value)}
          size="small"
          sx={{ minWidth: 120 }}
        >
          {BOOL_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
          ))}
        </TextField>
      )}
    </Box>
  );
};

export default TicketFilters;