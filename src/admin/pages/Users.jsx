import { useCallback, useEffect, useState } from "react";
import api from "../../api/api";
import { isAdminRecordCollection } from "../adminData";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/auth/users");
      if (!isAdminRecordCollection(data)) {
        throw new Error("Users returned data that does not match the expected user records.");
      }
      setUsers(data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <p className="admin-eyebrow">CUSTOMERS</p>
          <h2>Users</h2>
          <p className="admin-page-description">View the accounts registered with your store.</p>
        </div>
        <span className="admin-record-count">
          {loading ? "Loading…" : `${users.length} ${users.length === 1 ? "user" : "users"}`}
        </span>
      </div>

      {error && (
        <div className="admin-alert" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadUsers}>Try again</button>
        </div>
      )}

      <section className="admin-panel">
        {loading ? (
          <p className="admin-state">Loading users…</p>
        ) : users.length === 0 && !error ? (
          <p className="admin-state">No user accounts were found.</p>
        ) : !error ? (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Account type</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const initials = (user.name || user.email || "?")
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")
                    .toUpperCase();

                  return (
                    <tr key={user._id}>
                      <td data-label="Name">
                        <div className="admin-user-cell">
                          <span className="admin-avatar admin-avatar-small" aria-hidden="true">{initials}</span>
                          <span className="admin-cell-primary">{user.name || "—"}</span>
                        </div>
                      </td>
                      <td data-label="Email">{user.email || "—"}</td>
                      <td data-label="Account type">
                        <span className={`admin-status ${user.isAdmin ? "status-admin" : "status-customer"}`}>
                          {user.isAdmin ? "Admin" : "Customer"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </section>
  );
}

export default Users;
