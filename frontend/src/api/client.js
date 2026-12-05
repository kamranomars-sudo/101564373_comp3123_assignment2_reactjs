import axios from 'axios';

export const sessionKey = 'comp3123.token';
export const sessionExpired = 'comp3123:session-expired';
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  timeout: 20000
});

api.interceptors.request.use(config => {
  if (!config.publicRequest) {
    const token = localStorage.getItem(sessionKey);
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

api.interceptors.response.use(response => response, error => {
  const current = localStorage.getItem(sessionKey);
  if (error.response?.status === 401 && !error.config.publicRequest &&
      current && error.config.headers.get('Authorization') === `Bearer ${current}`) {
    localStorage.removeItem(sessionKey);
    window.dispatchEvent(new Event(sessionExpired));
  }
  return Promise.reject(error);
});

const employeesPath = '/api/v1/emp/employees';
const data = promise => promise.then(response => response.data);

export function authenticate(mode, fields) {
  return data(api.post(`/api/v1/user/${mode}`, fields, { publicRequest: true }));
}

export function getEmployees(filters, signal) {
  const path = Object.keys(filters).length ? `${employeesPath}/search` : employeesPath;
  return data(api.get(path, { params: filters, signal })).then(result => result.employees);
}

export function getEmployee(id, signal) {
  return data(api.get(`${employeesPath}/${encodeURIComponent(id)}`, { signal }))
    .then(result => result.employee);
}

export function saveEmployee(id, fields, file) {
  let body = fields;
  if (file) {
    body = new FormData();
    Object.entries(fields).forEach(([field, value]) => body.append(field, value));
    body.append('profile_picture', file);
  }
  return data(id
    ? api.put(`${employeesPath}/${encodeURIComponent(id)}`, body)
    : api.post(employeesPath, body)).then(result => result.employee);
}

export function deleteEmployee(id) {
  return api.delete(employeesPath, { params: { eid: id } });
}

export function errorMessage(error) {
  const status = error.response?.status;
  const payload = error.response?.data?.error;
  if (!status) return 'Could not reach the server. Check your connection and try again.';
  if (status >= 500) return 'The server is temporarily unavailable. Try again shortly.';
  if (status === 429) return 'Too many requests. Wait a few minutes and try again.';
  if (status === 403 || status === 404) return 'This employee is unavailable or you do not have access.';
  if (status === 413) return 'Choose an image 2 MB or smaller.';
  if (status === 400 && Array.isArray(payload?.details)) {
    return 'Check these fields: ' + payload.details.map(detail => detail.field.replaceAll('_', ' ') || 'form').join(', ') + '.';
  }
  return payload?.message || 'The request could not be completed.';
}
