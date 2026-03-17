const API_URL = 'http://localhost:3000/api/customers'

export async function getCustomers() {
  const response = await fetch(API_URL)

  if (!response.ok) {
    throw new Error('Error al obtener customers')
  }

  return await response.json()
}

export async function createCustomer(customerData) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(customerData)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || data.error || 'Error al crear customer')
  }

  return data
}
