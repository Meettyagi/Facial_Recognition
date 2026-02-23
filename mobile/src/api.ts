import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Platform-specific API URL
// For physical device, use your computer's IP address
const API_BASE_URL = Platform.select({
    android: 'http://100.64.5.245:8000', // Your computer's IP
    ios: 'http://100.64.5.245:8000',     // Your computer's IP
    default: 'http://100.64.5.245:8000'
});

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ============= Authentication =============

export const login = async (email: string, password: string) => {
    const response = await api.post('/api/auth/login', { email, password });
    return response.data;
};

export const getCurrentUser = async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
};

// ============= Attendance =============

export const markAttendance = async (photoUri: string, latitude?: number, longitude?: number) => {
    const formData = new FormData();

    // Add photo
    formData.append('file', {
        uri: photoUri,
        type: 'image/jpeg',
        name: 'attendance.jpg',
    } as any);

    // Add location if available
    if (latitude !== undefined && longitude !== undefined) {
        formData.append('latitude', latitude.toString());
        formData.append('longitude', longitude.toString());
    }

    const response = await api.post('/api/attendance/mark', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
};

export const getAttendanceHistory = async (limit: number = 30) => {
    const response = await api.get('/api/attendance/history', {
        params: { limit },
    });
    return response.data;
};

export const checkTodayAttendance = async () => {
    const response = await api.get('/api/attendance/today');
    return response.data;
};

export default api;
