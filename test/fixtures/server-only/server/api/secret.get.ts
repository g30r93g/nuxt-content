import { eventHandler } from 'h3'

export default eventHandler(async (event) => {
  return await queryCollection(event, 'secret').path('/secret/hidden').first()
})
