import request from './request' // 你如果没有封装 axios，我也给你最小版在下方

export const apiRegister = (data) => request.post('/api/auth/register', data)
export const apiLogin = (data) => request.post('/api/auth/login', data)
