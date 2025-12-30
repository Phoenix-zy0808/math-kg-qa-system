import axios from 'axios'

const request = axios.create({
  // baseURL: 'http://localhost:8080',
  baseURL: 'http://19cfc9b6.r26.cpolar.top',
  timeout: 10000
});

request.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = "Bearer " + token; // ✅ 必须是 Bearer
  }
  return config;
});

export default request;