import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api', // must include Laravel port
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true, // allows cookies if needed
});

export default api;
