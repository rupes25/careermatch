import axios from "axios";

export const authApi = axios.create({
    baseURL: 'http://localhost:8081/api/auth',
    withCredentials: true
})