import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import {
  validateName,
  validateEmail,
  validatePassword,
  validateAddress,
} from '../utils/validators';
import './AdminPages.css';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState('asc');

  // Add User Modal
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState({
    name: '', email: '', password: '', address: '', role: 'USER',
  });
  const [modalErrors, setModalErrors] = useState({});
  const [modalServerError, setModalServerError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  const fetchUsers = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: pagination.limit,
        sortBy,
        sortOrder,
      };
      if (filters.name) params.name = filters.name;
      if (filters.email) params.email = filters.email;
      if (filters.address) params.address = filters.address;
      if (filters.role) params.role = filters.role;

      const res = await api.get('/users', { params });
      setUsers(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError('Failed to load users.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder, pagination.limit]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return '↕';
    return sortOrder === 'asc' ? '↑' : '↓';
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({ name: '', email: '', address: '', role: '' });
  };

  const handlePageChange = (newPage) => {
    fetchUsers(newPage);
  };

  // Modal handlers
  const openModal = () => {
    setShowModal(true);
    setModalData({ name: '', email: '', password: '', address: '', role: 'USER' });
    setModalErrors({});
    setModalServerError('');
    setModalSuccess('');
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleModalChange = (e) => {
    const { name, value } = e.target;
    setModalData((prev) => ({ ...prev, [name]: value }));
    if (modalErrors[name]) {
      setModalErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (modalServerError) setModalServerError('');
  };

  const validateModal = () => {
    const errs = {};
    const nameErr = validateName(modalData.name);
    const emailErr = validateEmail(modalData.email);
    const passErr = validatePassword(modalData.password);
    const addrErr = validateAddress(modalData.address);
    if (nameErr) errs.name = nameErr;
    if (emailErr) errs.email = emailErr;
    if (passErr) errs.password = passErr;
    if (addrErr) errs.address = addrErr;
    return errs;
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    const errs = validateModal();
    if (Object.keys(errs).length > 0) {
      setModalErrors(errs);
      return;
    }

    setModalLoading(true);
    setModalServerError('');

    try {
      await api.post('/users', modalData);
      setModalSuccess('User created successfully!');
      setTimeout(() => {
        closeModal();
        fetchUsers();
      }, 1500);
    } catch (err) {
      setModalServerError(err.response?.data?.message || 'Failed to create user.');
    } finally {
      setModalLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    if (role === 'ADMIN') return <span className="badge badge-admin">Admin</span>;
    if (role === 'STORE_OWNER') return <span className="badge badge-owner">Owner</span>;
    return <span className="badge badge-user">User</span>;
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <div className="flex justify-between items-center">
          <div>
            <h1>Manage Users</h1>
            <p>View, search, and manage all platform users</p>
          </div>
          <button className="btn btn-primary" onClick={openModal} id="add-user-btn">
            <span>+</span> Add User
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Filters */}
      <div className="glass-card filter-bar" id="user-filters">
        <div className="filter-grid">
          <div className="filter-item">
            <label>Name</label>
            <input
              type="text"
              name="name"
              placeholder="Search by name..."
              value={filters.name}
              onChange={handleFilterChange}
              id="filter-name"
            />
          </div>
          <div className="filter-item">
            <label>Email</label>
            <input
              type="text"
              name="email"
              placeholder="Search by email..."
              value={filters.email}
              onChange={handleFilterChange}
              id="filter-email"
            />
          </div>
          <div className="filter-item">
            <label>Address</label>
            <input
              type="text"
              name="address"
              placeholder="Search by address..."
              value={filters.address}
              onChange={handleFilterChange}
              id="filter-address"
            />
          </div>
          <div className="filter-item">
            <label>Role</label>
            <select name="role" value={filters.role} onChange={handleFilterChange} id="filter-role">
              <option value="">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="USER">User</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
          </div>
        </div>
        {(filters.name || filters.email || filters.address || filters.role) && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
            ✕ Clear Filters
          </button>
        )}
      </div>

      {/* Data Table */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner spinner-lg"></div>
          <p>Loading users...</p>
        </div>
      ) : users.length === 0 ? (
        <div className="empty-state glass-card">
          <div className="empty-state-icon">👤</div>
          <h3>No users found</h3>
          <p>Try adjusting your filters or add a new user.</p>
        </div>
      ) : (
        <>
          <div className="table-wrapper glass-card" id="users-table">
            <table className="data-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('id')} className="sortable">
                    ID {getSortIcon('id')}
                  </th>
                  <th onClick={() => handleSort('name')} className="sortable">
                    Name {getSortIcon('name')}
                  </th>
                  <th onClick={() => handleSort('email')} className="sortable">
                    Email {getSortIcon('email')}
                  </th>
                  <th>Address</th>
                  <th onClick={() => handleSort('role')} className="sortable">
                    Role {getSortIcon('role')}
                  </th>
                  <th>Store Rating</th>
                  <th onClick={() => handleSort('createdAt')} className="sortable">
                    Created {getSortIcon('createdAt')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => (
                  <tr key={user.id} style={{ animationDelay: `${idx * 0.05}s` }}>
                    <td className="td-id">{user.id}</td>
                    <td className="td-name">{user.name}</td>
                    <td className="td-email">{user.email}</td>
                    <td className="td-address" title={user.address}>
                      {user.address?.length > 40
                        ? user.address.substring(0, 40) + '...'
                        : user.address}
                    </td>
                    <td>{getRoleBadge(user.role)}</td>
                    <td className="td-rating">
                      {user.role === 'STORE_OWNER' ? (
                        user.storeRating !== null ? (
                          <div className="table-rating">
                            <span className="star star-filled">★</span>
                            <span className="rating-number">{user.storeRating.toFixed(1)}</span>
                          </div>
                        ) : 'No Store'
                      ) : '—'}
                    </td>
                    <td className="td-date">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pagination" id="users-pagination">
            <span className="pagination-info">
              Showing {(pagination.page - 1) * pagination.limit + 1}-
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
              {pagination.total}
            </span>
            <div className="pagination-buttons">
              <button
                className="btn btn-secondary btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                ← Previous
              </button>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                .filter(
                  (p) =>
                    p === 1 ||
                    p === pagination.totalPages ||
                    Math.abs(p - pagination.page) <= 1
                )
                .map((p, idx, arr) => {
                  const elements = [];
                  if (idx > 0 && p - arr[idx - 1] > 1) {
                    elements.push(
                      <span key={`dots-${p}`} className="pagination-dots">
                        ...
                      </span>
                    );
                  }
                  elements.push(
                    <button
                      key={p}
                      className={`btn btn-sm ${
                        p === pagination.page ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={() => handlePageChange(p)}
                    >
                      {p}
                    </button>
                  );
                  return elements;
                })}
              <button
                className="btn btn-secondary btn-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next →
              </button>
            </div>
          </div>
        </>
      )}

      {/* Add User Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal} id="add-user-modal">
          <div className="modal glass-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New User</h2>
              <button className="btn btn-ghost btn-sm" onClick={closeModal}>✕</button>
            </div>

            {modalServerError && (
              <div className="alert alert-error">{modalServerError}</div>
            )}
            {modalSuccess && (
              <div className="alert alert-success">{modalSuccess}</div>
            )}

            <form onSubmit={handleAddUser} className="modal-form">
              <div className="form-group">
                <label htmlFor="modal-name">Full Name</label>
                <input
                  type="text"
                  id="modal-name"
                  name="name"
                  placeholder="Min 20 characters"
                  value={modalData.name}
                  onChange={handleModalChange}
                  className={modalErrors.name ? 'error' : ''}
                />
                {modalErrors.name && <div className="form-error">{modalErrors.name}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="modal-email">Email</label>
                <input
                  type="email"
                  id="modal-email"
                  name="email"
                  placeholder="user@example.com"
                  value={modalData.email}
                  onChange={handleModalChange}
                  className={modalErrors.email ? 'error' : ''}
                />
                {modalErrors.email && <div className="form-error">{modalErrors.email}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="modal-password">Password</label>
                <input
                  type="password"
                  id="modal-password"
                  name="password"
                  placeholder="8-16 chars, 1 uppercase, 1 special"
                  value={modalData.password}
                  onChange={handleModalChange}
                  className={modalErrors.password ? 'error' : ''}
                />
                {modalErrors.password && (
                  <div className="form-error">{modalErrors.password}</div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="modal-address">Address</label>
                <textarea
                  id="modal-address"
                  name="address"
                  placeholder="Enter address (max 400 chars)"
                  value={modalData.address}
                  onChange={handleModalChange}
                  className={modalErrors.address ? 'error' : ''}
                  rows={2}
                />
                {modalErrors.address && (
                  <div className="form-error">{modalErrors.address}</div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="modal-role">Role</label>
                <select
                  id="modal-role"
                  name="role"
                  value={modalData.role}
                  onChange={handleModalChange}
                >
                  <option value="USER">Normal User</option>
                  <option value="STORE_OWNER">Store Owner</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={modalLoading}>
                  {modalLoading ? (
                    <>
                      <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></div>
                      Creating...
                    </>
                  ) : (
                    'Create User'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
