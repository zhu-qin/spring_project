import { useEffect, useState } from 'react'

export default function App() {
  const [items, setItems] = useState([])
  const [orders, setOrders] = useState([])
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [quantities, setQuantities] = useState({})
  const [error, setError] = useState('')

  const loadData = async () => {
    try {
      setError('')
      const [itemsRes, ordersRes] = await Promise.all([
        fetch('/api/items'),
        fetch('/api/orders'),
      ])
      if (!itemsRes.ok || !ordersRes.ok) {
        throw new Error('Gateway returned an error. Make sure all 4 Spring apps are running.')
      }
      setItems(await itemsRes.json())
      setOrders(await ordersRes.json())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleAddItem = async (e) => {
    e.preventDefault()
    if (!name.trim() || !price) return

    const newItem = {
      id: Date.now(),
      name: name.trim(),
      price: parseFloat(price),
    }

    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem),
    })

    if (res.ok) {
      setName('')
      setPrice('')
      loadData()
    }
  }

  const handlePlaceOrder = async (itemId) => {
    const qty = quantities[itemId] || 1
    const res = await fetch(`/api/orders/place/${itemId}?quantity=${qty}`)
    if (res.ok) {
      loadData()
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '2rem auto', fontFamily: 'sans-serif', padding: '0 1rem' }}>
      <h1>Microservices Store</h1>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <section style={{ marginBottom: '2rem' }}>
        <h2>Add New Item</h2>
        <form onSubmit={handleAddItem} style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            placeholder="Item name (e.g., Mouse)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="number"
            step="0.01"
            placeholder="Price (e.g., 29.99)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <button type="submit">Add Item</button>
        </form>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2>Available Items</h2>
        {items.length === 0 ? (
          <p>No items found.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {items.map((item) => (
              <li
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: 6,
                  marginBottom: '0.5rem',
                }}
              >
                <span>
                  <strong>{item.name}</strong> — ${item.price.toFixed(2)}
                </span>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="number"
                    min="1"
                    value={quantities[item.id] || 1}
                    onChange={(e) =>
                      setQuantities({ ...quantities, [item.id]: Number(e.target.value) })
                    }
                    style={{ width: 60 }}
                  />
                  <button onClick={() => handlePlaceOrder(item.id)}>Order</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Placed Orders</h2>
        {orders.length === 0 ? (
          <p>No orders placed yet.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {orders.map((order) => (
              <li
                key={order.orderId}
                style={{
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: 6,
                  marginBottom: '0.5rem',
                }}
              >
                Order #{order.orderId}: <strong>{order.quantity}x {order.itemName}</strong> — Total:{' '}
                <strong>${order.totalPrice.toFixed(2)}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}