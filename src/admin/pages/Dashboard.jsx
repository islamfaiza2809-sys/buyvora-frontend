import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaBoxOpen, FaLayerGroup, FaShoppingBag, FaUsers } from "react-icons/fa";
import api from "../../api/api";
import { isAdminRecordCollection } from "../adminData";

const statisticCards = [
  { key: "products", label: "Total products", icon: FaBoxOpen, link: "/admin/products" },
  { key: "orders", label: "Total orders", icon: FaShoppingBag, link: "/admin/orders" },
  { key: "users", label: "Registered users", icon: FaUsers, link: "/admin/users" },
  { key: "categories", label: "Categories", icon: FaLayerGroup, link: "/admin/categories" },
];

function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [productsResponse, ordersResponse, usersResponse, categoriesResponse] =
        await Promise.all([
          api.get("/products"),
          api.get("/orders"),
          api.get("/auth/users"),
          api.get("/categories"),
        ]);
      const collections = [
        productsResponse.data,
        ordersResponse.data,
        usersResponse.data,
        categoriesResponse.data,
      ];

      if (collections.some((collection) => !isAdminRecordCollection(collection))) {
        throw new Error("The admin overview returned data that does not match the expected records.");
      }

      setOverview({
        products: productsResponse.data,
        orders: ordersResponse.data,
        users: usersResponse.data,
        categories: categoriesResponse.data,
      });
    } catch (requestError) {
      setOverview(null);
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to load the admin overview."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview, refreshKey]);

  const recentOrders = overview
    ? [...overview.orders]
        .sort(
          (first, second) =>
            new Date(second.createdAt).getTime() -
            new Date(first.createdAt).getTime()
        )
        .slice(0, 5)
    : [];

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <p className="admin-eyebrow">STORE PERFORMANCE</p>
          <h2>Overview</h2>
          <p className="admin-page-description">
            A live snapshot of your store activity and catalogue.
          </p>
        </div>
      </div>

      {error && (
        <div className="admin-alert" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setRefreshKey((key) => key + 1)}>
            Try again
          </button>
        </div>
      )}

      <div className="admin-cards">
        {statisticCards.map(({ key, label, icon: Icon, link }) => (
          <Link className="admin-card" key={key} to={link}>
            <div className="admin-card-topline">
              <span>{label}</span>
              <Icon aria-hidden="true" />
            </div>
            <strong className="admin-stat-value">
              {loading ? <span className="admin-loading-value" /> : overview?.[key].length ?? "—"}
            </strong>
            <span className="admin-card-link">View records <span aria-hidden="true">→</span></span>
          </Link>
        ))}
      </div>

      <section className="admin-panel admin-recent-orders">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">LATEST ACTIVITY</p>
            <h3>Recent orders</h3>
          </div>
          <Link className="admin-text-link" to="/admin/orders">
            All orders <span aria-hidden="true">→</span>
          </Link>
        </div>

        {loading ? (
          <p className="admin-state">Loading recent orders…</p>
        ) : error ? (
          <p className="admin-state">Recent orders are unavailable until the overview loads.</p>
        ) : recentOrders.length === 0 ? (
          <p className="admin-state">No orders have been placed yet.</p>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td data-label="Order">#{String(order._id).slice(-8).toUpperCase()}</td>
                    <td data-label="Items">{Array.isArray(order.items) ? order.items.length : 0}</td>
                    <td data-label="Total">Rs. {order.totalAmount}</td>
                    <td data-label="Status">
                      <span className={`admin-status status-${String(order.status || "unknown").toLowerCase().replace(/[^a-z0-9-]/g, "-")}`}>
                        {order.status || "Unknown"}
                      </span>
                    </td>
                    <td data-label="Date">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export default Dashboard;
