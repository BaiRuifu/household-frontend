import request from '../utils/request'

export function getLandlordListApi() {
  return request({ url: '/landlord/list', method: 'get' })
}
