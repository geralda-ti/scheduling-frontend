import axios from 'axios';
import router from '../router';

// Buat instance axios
const api = axios.create({
    baseURL: import.meta.env.PROD ? 'https://geralda.informatika.cc/api' : 'http://localhost:8080/api'
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor response
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Token expired atau tidak valid
            localStorage.removeItem('token');
            router.push('/login'); // Redirect ke login
        }
        return Promise.reject(error);
    }
);

export default api;
