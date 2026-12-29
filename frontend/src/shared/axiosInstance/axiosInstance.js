import axios from "axios";

export const axiosinstance = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
})

axiosinstance.interceptors.request.use((config) => {
    const access = localStorage.getItem('accessToken')
    
    if (access) {
        config.headers.Authorization = `Bearer ${access}`
    }
    return config
})