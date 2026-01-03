import React from 'react';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import CircularProgress from '@mui/material/CircularProgress';
import { useDropdown } from '../hooks/useDropdown';

const DropdownField = ({
  label,
  value,
  onChange,
  dropdownKey,
  valueKey = 'id',
  labelKey = 'name',
  required = false,
  disabled = false,
}) => {
  const { data: options, isLoading, error } = useDropdown(dropdownKey);
console.log(options)
  if (error) {
    return (
      <TextField
        label={label}
        value=""
        disabled
        error
        helperText="Failed to load options"
        size="small"
        fullWidth
      />
    );
  }

  return (
    <TextField
      select
      label={label}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      required={required}
      disabled={disabled || isLoading}
      size="small"
      fullWidth
      InputProps={{
        endAdornment: isLoading ? <CircularProgress size={20} /> : null,
      }}
    >
      <MenuItem value="">
        <em>{isLoading ? 'Loading...' : 'Select...'}</em>
      </MenuItem>
      {options.map((option) => (
        <MenuItem key={option[valueKey]} value={option[valueKey]}>
          {option[labelKey]}
        </MenuItem>
      ))}
    </TextField>
  );
};

export default React.memo(DropdownField);