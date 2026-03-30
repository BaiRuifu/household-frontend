import request from '../utils/request'

export function getTagListApi() {
  return request({ url: '/tag/list', method: 'get' })
}
