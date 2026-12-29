import { useCallback, useEffect, useState } from "react";
import api from "../../api/api";
import { isAdminRecordCollection } from "../adminData";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/orders");
      if (!isAdminRecordCollection(data)) {
        throw new Error("Orders returned data that does not match the expected order records.");
      }
      setOrders(data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <p className="admin-eyebrow">FULFILMENT</p>
          <h2>Orders</h2>
          <p className="admin-page-description">Review customer orders and their current status.</p>
        </div>
        <span className="admin-record-count">
          {loading ? "Loading…" : `${orders.length} ${orders.length === 1 ? "order" : "orders"}`}
        </span>
      </div>

      {error && (
        <div className="admin-alert" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadOrders}>Try again</button>
        </div>
      )}

      <section className="admin-panel">
        {loading ? (
          <p className="admin-state">Loading orders…</p>
        ) : orders.length === 0 && !error ? (
          <p className="admin-state">No orders have been placed yet.</p>
        ) : !error ? (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Address</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td data-label="Order" className="admin-order-id">{order._id}</td>
                    <td data-label="Items">
                      <div className="admin-order-items">
                        {(Array.isArray(order.items) ? order.items : []).map((item, index) => (
                          <span key={item.productId?._id || `${item.name}-${index}`}>
                            {item.name} <small>× {item.qty}</small>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td data-label="Total">Rs. {order.totalAmount}</td>
                    <td data-label="Payment">{order.paymentMethod || "—"}</td>
                    <td data-label="Status">
                      <span className={`admin-status status-${String(order.status || "unknown").toLowerCase().replace(/[^a-z0-9-]/g, "-")}`}>
                        {order.status || "Unknown"}
                      </span>
                    </td>
                    <td data-label="Address" className="admin-address">{order.address || "—"}</td>
                    <td data-label="Date">
                      {order.createdAt ? new Date(order.createdAt).toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </section>
  );
}

export default Orders;
