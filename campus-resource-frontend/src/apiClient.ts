import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/',
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const url = config.url;
    if (url && !url.endsWith('/') && !url.includes('?')) {
        config.url = `${url}/`;
    }
    return config;
});

export default api;
