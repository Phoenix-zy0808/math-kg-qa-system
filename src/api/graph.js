import http from './http'

export const apiGraphInit = () => http.get('/api/graph/init')
export const apiSearch = (keyword, page = 1, pageSize = 5) => {
    return http.get('/api/search', {
      params: {
        keyword,
        page,
        pageSize
      }
    })
  }
  
export const apiTrace = (concept) => http.get('/api/trace', { params: { concept } })
export const apiChatSend = (userId, question) => {
  return http.post('/api/chat/send', { userId, question })
}
