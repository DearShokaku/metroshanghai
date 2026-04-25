import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.response.use(
  response => response.data,
  error => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

export const searchStations = (keyword) => {
  return api.get('/stations/search', { params: { keyword } })
}

export const getStationById = (id) => {
  return api.get(`/stations/${id}`)
}

export const getAllStations = () => {
  return api.get('/stations')
}

export const getRoutes = (startId, endId) => {
  return api.get('/routes/plan', { 
    params: { startId, endId } 
  })
}

export const getAllLines = () => {
  return api.get('/lines')
}

export const getLineById = (id) => {
  return api.get(`/lines/${id}`)
}

export default api
