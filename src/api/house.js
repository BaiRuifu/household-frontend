import request from '../utils/request'

export function getHouseListApi() {
  return request({ url: '/house/list', method: 'get' })
}

export function createHouseApi(data) {
  return request({ url: '/house', method: 'post', data })
}

export function updateHouseApi(id, data) {
  return request({ url: `/house/${id}`, method: 'put', data })
}

export function deleteHouseApi(id) {
  return request({ url: `/house/${id}`, method: 'delete' })
}

export function getHouseDetailApi(id) {
  return request({ url: `/house/${id}`, method: 'get' })
}

export function getCurrentResidentsApi(houseId) {
  return request({ url: `/house/${houseId}/persons/current`, method: 'get' })
}

export function createHouseResidentApi(houseId, data) {
  return request({ url: `/house/${houseId}/person`, method: 'post', data })
}

export function updateHouseResidentApi(houseId, personId, data) {
  return request({ url: `/house/${houseId}/person/${personId}`, method: 'put', data })
}

export function deleteHouseResidentApi(houseId, personId) {
  return request({ url: `/house/${houseId}/person/${personId}`, method: 'delete' })
}

export function exportResidentsApi(params) {
  return request({
    url: '/export/house-residents',
    method: 'post',
    data: params,
    responseType: 'blob'
  })
}
