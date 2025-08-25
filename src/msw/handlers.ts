import { http, HttpResponse } from 'msw'

export const handlers = [
  // Sample API Mock Handler
  http.get('/api/example', () => {
    return HttpResponse.json({
      message: 'Hello from MSW!',
      data: { id: 1, name: 'Example' },
    })
  }),
]
