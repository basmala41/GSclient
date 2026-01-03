const Environment={
  BASEONE:"https://api.geniussystem.net/api",
  BASETWO:"https://adminapi.geniussystemtest.com/api"
 
}

 const config = {
  development: {
     BASE_URL: Environment.BASEONE,
    API_TIMEOUT: 60000, 
  },
  production: {
    BASE_URL: Environment.BASEONE,
    API_TIMEOUT: 60000, 
  },
  test: {
    BASE_URL: Environment.BASEONE,
    API_TIMEOUT: 60000, 
  },
};



export const IMAGE_UPLOAD_CONFIG = {
  BASE_URL: Environment.BASEONE, // Use same base URL as regular API to avoid CORS issues
  TIMEOUT: 120000, // 2 minutes for image uploads
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
  ],
};

const getEnvironment = () => {
  return "development";
};

export const ENV_CONFIG = config[getEnvironment()];

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/admin/AdminAuth/login",
    GET_USERNAME: "/admin/AdminAuth/getUsername",
    REFRESH_TOKEN: "/admin/AdminAuth/refresh", 
  },
  ADMIN_OPTIONS: {
    APP_OPTIONS: "/admin/AdminOptions/appOptions",
    APP_LANGUAES: "/admin/AdminOptions/getLanguage",
  },


  CLIENTS: {
    GET_CLIENTS: "/admin/Customer/getCustomers",
    GET_CUSTOMER_BY_ID: "/admin/Customer/getCustomerById",
    GET_CUSTOMER_MACHINES: "/admin/Customer/getCustomerMachine",  // ADD
    MANAGE_BRANCH: "/admin/Customer",
    CLOSE_BRANCH: "/admin/Customer/colseBranch",
    MANAGE_MACHINE: "/admin/Customer/manageMachine",
    DELETE_MACHINE: "/admin/Customer/deleteMachine",
    CHANGE_MACHINE_STATUS: "/admin/Customer/changeMachineStatus",
    TRANSFER_MACHINES: "/admin/Customer/transferMachines",  // ADD
  },
  
DROPDOWNS: {
  MACHINE_TYPES: "/admin/Customer/getMachineTypes",
},
TICKETS: {
  GET_TICKETS: "/admin/AdminTicket",
  GET_TICKET_BY_ID: "/admin/AdminTicket/getTicketById",
  TICKET_ACTION: "/admin/AdminTicket/ticketAction",
  APPROVE_TICKET: "/admin/AdminTicket/approveTicketStatus",
  TRANSFER_TICKET: "/admin/AdminTicket/transfareAction",
  CLOSE_TICKET: "/admin/AdminTicket/closeTicket",
  GET_LOCAL_USERS: "/admin/ManageLocalUser",
},
COMPLAINTS: {
  GET_COMPLAINTS: "/admin/ComplaintAdmin",
  RESPOND_COMPLAINT: "/admin/ComplaintAdmin",
},
VISIT_FORM: {
  GET_VISIT_FORMS: "/admin/VisitForm",
  CREATE_VISIT_FORM: "/admin/VisitForm",
  UPDATE_VISIT_FORM: "/admin/VisitForm",
  DELETE_VISIT_FORM: "/admin/VisitForm",
  ADD_DETAILS: "/admin/VisitForm/addAllDetails",
  MANAGE_DETAIL: "/admin/VisitForm/manageDetail",
  DELETE_DETAIL: "/admin/VisitForm/deleteQuestionDetail",
  GET_QUESTION_TYPES: "/admin/VisitForm/questionTypes",
},
NOTIFICATIONS: {
  GET_NOTIFICATIONS: "/admin/Notification",
  CREATE_NOTIFICATION: "/admin/Notification",
  UPDATE_NOTIFICATION: "/admin/Notification",
  DELETE_NOTIFICATION: "/admin/Notification",
  ADD_IMAGE: "/admin/Notification/addNotificationImage",
},
};

export const HTTP_METHODS = {
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  DELETE: "DELETE",
  PATCH: "PATCH",
};

export const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
  Accept: "application/json",
};


export const IMAGE_UPLOAD_HEADERS = {
  // Don't set Content-Type for multipart/form-data
  // Browser will automatically set it with the correct boundary
};


export const getAuthHeaders = (token) => ({
  ...DEFAULT_HEADERS,
  Authorization: `Bearer ${token}`,
});

export const getImageUploadHeaders = (token) => {
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  // Don't set Content-Type - let browser handle it for FormData
  return headers;
};


export const buildUrl = (endpoint, params = {}) => {
  const url = new URL(`${ENV_CONFIG.BASE_URL}${endpoint}`);
  Object.keys(params).forEach((key) => {
    if (params[key] !== undefined && params[key] !== null) {
      url.searchParams.append(key, params[key]);
    }
  });
  return url.toString();
};

export const buildImageUrl = (endpoint, params = {}) => {
  const url = new URL(`${IMAGE_UPLOAD_CONFIG.BASE_URL}${endpoint}`);
  Object.keys(params).forEach((key) => {
    if (params[key] !== undefined && params[key] !== null) {
      url.searchParams.append(key, params[key]);
    }
  });
  return url.toString();
};


export const validateImageFile = (file) => {
  if (!file) return { valid: false, error: "No file provided" };

  if (file.size > IMAGE_UPLOAD_CONFIG.MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size must be less than ${
        IMAGE_UPLOAD_CONFIG.MAX_FILE_SIZE / (1024 * 1024)
      }MB`,
    };
  }
  if (!IMAGE_UPLOAD_CONFIG.ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `File type must be one of: ${IMAGE_UPLOAD_CONFIG.ALLOWED_TYPES.join(
        ", "
      )}`,
    };
  }
  return { valid: true, error: null };
};


export const API_STATUS = {
  SUCCESS: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

export const REQUEST_CONFIG = {
  timeout: ENV_CONFIG.API_TIMEOUT,
  imageTimeout: IMAGE_UPLOAD_CONFIG.TIMEOUT,
  retries: 3,
  retryDelay: 1000, 
};
