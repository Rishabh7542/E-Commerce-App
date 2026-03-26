import { useState, useEffect } from "react";
import "./Orders.css";

const ORDERS_API_URL = "http://localhost:8080/api/orders";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadOrders = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(ORDERS_API_URL, { signal: controller.signal });

        if (!res.ok) {
          throw new Error("Failed to fetch orders");
        }

        const data = await res.json();
        setOrders(data);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadOrders();

    return () => controller.abort();
  }, []);

  const toggleOrder = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  if (loading) return <div className="page-status">Loading orders...</div>;
  if (error) return <div className="page-status error">Error: {error}</div>;

  return (
    <div className="orders-page">
      <h1>All Orders</h1>
      {orders.length === 0 ? (
        <p className="no-results">No orders found.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.orderId} className="order-card">
              <div
                className="order-header"
                onClick={() => toggleOrder(order.orderId)}
              >
                <div className="order-header-left">
                  <span className="order-id">#{order.orderId}</span>
                  <span className="order-customer">{order.customerName}</span>
                </div>
                <div className="order-header-right">
                  <span className={`order-status status-${order.status?.toLowerCase()}`}>
                    {order.status}
                  </span>
                  <span className="order-date">{order.orderDate}</span>
                  <span className="order-toggle">
                    {expandedOrder === order.orderId ? "▲" : "▼"}
                  </span>
                </div>
              </div>

              {expandedOrder === order.orderId && (
                <div className="order-details">
                  <p className="order-email">{order.email}</p>
                  <table className="order-items-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, idx) => (
                        <tr key={idx}>
                          <td>{item.productName}</td>
                          <td>{item.quantity}</td>
                          <td>${item.totalPrice.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="order-total">
                    <span>Order Total:</span>
                    <span className="order-total-price">
                      ${order.items
                        .reduce((sum, item) => sum + item.totalPrice, 0)
                        .toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
