import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ============= Authentication =============

export const login = async (email, password) => {
    const response = await api.post('/api/auth/login', { email, password });
    return response.data;
};

export const getCurrentUser = async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
};

// ============= Employee Management =============

export const registerEmployee = async (formData) => {
    const response = await api.post('/api/employees', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

export const getEmployees = async () => {
    const response = await api.get('/api/employees');
    return response.data;
};

export const getEmployee = async (employeeId) => {
    const response = await api.get(`/api/employees/${employeeId}`);
    return response.data;
};

export const updateEmployee = async (employeeId, data) => {
    const response = await api.put(`/api/employees/${employeeId}`, data);
    return response.data;
};

export const deleteEmployee = async (employeeId) => {
    const response = await api.delete(`/api/employees/${employeeId}`);
    return response.data;
};

// ============= Attendance Reports =============

export const getAttendanceReport = async (startDate, endDate, employeeId = null) => {
    const params = { start_date: startDate, end_date: endDate };
    if (employeeId) params.employee_id = employeeId;

    const response = await api.get('/api/attendance/report', { params });
    return response.data;
};

export const getTodayStats = async () => {
    const response = await api.get('/api/attendance/stats/today');
    return response.data;
};

// ============= System Stats =============

export const getStats = async () => {
    const response = await api.get('/api/stats');
    return response.data;
};

export const resetData = async () => {
    const response = await api.delete('/api/admin/reset');
    return response.data;
};

export default api;
