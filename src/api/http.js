import axios from 'axios'

const http = axios.create({
  baseURL: '', // 因为用 vite proxy，直接用相对路径
  timeout: 360000
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default http
