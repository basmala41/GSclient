export const FIELD_TYPES = {
  TEXT: 'text',
  NUMBER: 'number',
  EMAIL: 'email',
  PASSWORD: 'password',
  SELECT: 'select',
  TEXTAREA: 'textarea',
  COLOR: 'color',
  DATE: 'date',
  LOCATION: 'location', 
  DROPDOWN: 'dropdown',
};

// Branch form configuration
export const BRANCH_FORM_CONFIG = {
  title: 'Branch',
  idField: 'id',
  fields: [
    { key: 'branchCode', label: 'Branch Code', type: FIELD_TYPES.NUMBER },
    { key: 'branchName', label: 'Branch Name', type: FIELD_TYPES.TEXT, required: true },
    { key: 'branchTele', label: 'Telephone', type: FIELD_TYPES.TEXT },
    { key: 'branchMobile', label: 'Mobile', type: FIELD_TYPES.TEXT },
    { key: 'branchMangerName', label: 'Manager Name', type: FIELD_TYPES.TEXT },
    { key: 'branchManagerMobile', label: 'Manager Mobile', type: FIELD_TYPES.TEXT },
    // Location field - handles both address and location together
    { 
      key: 'branchAddress', 
      label: 'Address & Location', 
      type: FIELD_TYPES.LOCATION,
      locationKey: 'branchLocation',  // The field to store Google Maps URL
    },
  ],
  defaultValues: {
    branchCode: 0,
    branchName: '',
    branchAddress: '',
    branchLocation: '',
    branchTele: '',
    branchMobile: '',
    branchMangerName: '',
    branchManagerMobile: '',
  },
};

// Machine form configuration
export const MACHINE_FORM_CONFIG = {
  title: 'Machine',
  idField: 'machineId',
  fields: [
    { key: 'machineName', label: 'Machine Name', type: FIELD_TYPES.TEXT, required: true },
    { 
      key: 'machineType', 
      label: 'Machine Type', 
      type: FIELD_TYPES.DROPDOWN,
      dropdownKey: 'MACHINE_TYPES',  // Key from API_ENDPOINTS.DROPDOWNS
      valueKey: 'id',                 // Which field to use as value
      labelKey: 'name',               // Which field to display
    },
    { key: 'machineSerial', label: 'Serial Number', type: FIELD_TYPES.TEXT },
    { key: 'machineOperatingSystem', label: 'Operating System', type: FIELD_TYPES.TEXT },
    { key: 'machineRam', label: 'RAM', type: FIELD_TYPES.TEXT },
    { key: 'machineHdd', label: 'HDD', type: FIELD_TYPES.TEXT },
    { key: 'machineProcessor', label: 'Processor', type: FIELD_TYPES.TEXT },
    { key: 'machineNote', label: 'Note', type: FIELD_TYPES.TEXTAREA },
    { key: 'machineCloudUser', label: 'Cloud Username', type: FIELD_TYPES.TEXT },
    { key: 'machineCloudPass', label: 'Cloud Password', type: FIELD_TYPES.PASSWORD },
  ],
  defaultValues: {
    machineId: 0,
    machineName: '',
    machineType: 0,
    machineSerial: '',
    machineOperatingSystem: '',
    machineRam: '',
    machineHdd: '',
    machineProcessor: '',
    machineNote: '',
    machineCloudUser: '',
    machineCloudPass: '',
  },
};

// Complaint Response form configuration
export const COMPLAINT_RESPONSE_CONFIG = {
  title: 'الرد علي الشكوي',
  idField: 'complaintsId',
  fields: [
    { 
      key: 'response', 
      label: 'الرد علي الشكوي', 
      type: FIELD_TYPES.TEXTAREA, 
      required: true,
      rows: 3,
    },
  ],
  defaultValues: {
    complaintsId: 0,
    response: '',
  },
};

// Visit Form configuration
export const VISIT_FORM_CONFIG = {
  title: 'Visit Form',
  idField: 'id',
  fields: [
    { key: 'name', label: 'Name (Arabic)', type: FIELD_TYPES.TEXT, required: true },
    { key: 'englishName', label: 'English Name', type: FIELD_TYPES.TEXT, required: true },
    { key: 'questionNo', label: 'Question Number', type: FIELD_TYPES.NUMBER, required: true },
  ],
  defaultValues: {
    id: 0,
    name: '',
    englishName: '',
    questionNo: 0,
  },
};

// Visit Form Detail configuration
export const VISIT_FORM_DETAIL_CONFIG = {
  title: 'Question Details',
  idField: 'detailId',
  fields: [
    { key: 'name', label: 'Name (Arabic)', type: FIELD_TYPES.TEXT, required: true },
    { key: 'englishName', label: 'English Name', type: FIELD_TYPES.TEXT, required: true },
    { 
      key: 'codeType', 
      label: 'Question Type', 
      type: FIELD_TYPES.SELECT, 
      required: true,
      // Options will be loaded dynamically from API
    },
  ],
  defaultValues: {
    detailId: 0,
    name: '',
    englishName: '',
    codeType: 1,
  },
};

// Notification configuration
export const NOTIFICATION_CONFIG = {
  title: 'Notification',
  idField: 'id',
  fields: [
    { key: 'notificationTitle', label: 'Notification Title', type: FIELD_TYPES.TEXT, required: true },
    { key: 'notificationBody', label: 'Notification Body', type: FIELD_TYPES.TEXTAREA, required: true, rows: 4 },
    { 
      key: 'notificationType', 
      label: 'Notification Type', 
      type: FIELD_TYPES.SELECT, 
      required: true,
      options: [
        { value: 1, label: 'Home' },
        { value: 2, label: 'Ticket' },
        { value: 3, label: 'Complaint' },
      ],
    },
  ],
  defaultValues: {
    id: 0,
    notificationTitle: '',
    notificationBody: '',
    notificationType: 1,
  },
};