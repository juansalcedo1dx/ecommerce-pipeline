const API_URL = 'http://localhost:3000/api/orders'

export async function getOrders() {
  const response = await fetch(API_URL)

  if (!response.ok) {
    throw new Error('Error al obtener orders')
  }

  return await response.json()
}

export async function createOrder(orderData) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(orderData)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || data.error || 'Error al crear order')
  }

  return data
}
