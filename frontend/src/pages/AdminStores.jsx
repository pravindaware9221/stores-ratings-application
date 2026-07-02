import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import {
  validateName,
  validateEmail,
  validateAddress,
} from '../utils/validators';
import './AdminPages.css';

function AdminStores() {
  const [stores, setStores] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState('asc');

  // Add Store Modal
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState({
    name: '', email: '', address: '', ownerId: '',
  });
  const [modalErrors, setModalErrors] = useState({});
  const [modalServerError, setModalServerError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  const fetchStores = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: pagination.limit,
        sortBy,
        sortOrder,
      };
      if (filters.name) params.name = filters.name;
      if (filters.address) params.address = filters.address;

      const res = await api.get('/stores', { params });
      setStores(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError('Failed to load stores.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder, pagination.limit]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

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
    setFilters({ name: '', address: '' });
  };

  const handlePageChange = (newPage) => {
    fetchStores(newPage);
  };

  // Star display helper
  const renderStars = (rating) => {
    const stars = [];
    const full = Math.floor(rating);
    const hasHalf = rating - full >= 0.25;
    for (let i = 0; i < 5; i++) {
      if (i < full) {
        stars.push(<span key={i} className="star star-filled">★</span>);
      } else if (i === full && hasHalf) {
        stars.push(<span key={i} className="star star-half">★</span>);
      } else {
        stars.push(<span key={i} className="star star-empty-icon">★</span>);
      }
    }
    return stars;
  };

  // Modal handlers
  const openModal = () => {
    setShowModal(true);
    setModalData({ name: '', email: '', address: '', ownerId: '' });
    setModalErrors({});
    setModalServerError('');
    setModalSuccess('');
  };

  const closeModal = () => setShowModal(false);

  const handleModalChange = (e) => {
    const { name, value } = e.target;
    setModalData((prev) => ({ ...prev, [name]: value }));
    if (modalErrors[name]) setModalErrors((prev) => ({ ...prev, [name]: '' }));
    if (modalServerError) setModalServerError('');
  };

  const validateModal = () => {
    const errs = {};
    const nameErr = validateName(modalData.name);
    const emailErr = validateEmail(modalData.email);
    const addrErr = validateAddress(modalData.address);
    if (nameErr) errs.name = nameErr;
    if (emailErr) errs.email = emailErr;
    if (addrErr) errs.address = addrErr;
    if (!modalData.ownerId || isNaN(Number(modalData.ownerId)) || Number(modalData.ownerId) <= 0) {
      errs.ownerId = 'Valid Owner ID is required.';
    }
    return errs;
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    const errs = validateModal();
    if (Object.keys(errs).length > 0) {
      setModalErrors(errs);
      return;
    }

    setModalLoading(true);
    setModalServerError('');

    try {
      await api.post('/stores', modalData);
      setModalSuccess('Store created successfully!');
      setTimeout(() => {
        closeModal();
        fetchStores();
      }, 1500);
    } catch (err) {
      setModalServerError(err.response?.data?.message || 'Failed to create store.');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <div className="flex justify-between items-center">
          <div>
            <h1>Manage Stores</h1>
            <p>View, search, and manage all registered stores</p>
          </div>
          <button className="btn btn-primary" onClick={openModal} id="add-store-btn">
            <span>+</span> Add Store
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Filters */}
      <div className="glass-card filter-bar" id="store-filters">
        <div className="filter-grid filter-grid-2">
          <div className="filter-item">
            <label>Store Name</label>
            <input
              type="text"
              name="name"
              placeholder="Search by store name..."
              value={filters.name}
              onChange={handleFilterChange}
              id="filter-store-name"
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
              id="filter-store-address"
            />
          </div>
        </div>
        {(filters.name || filters.address) && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
            ✕ Clear Filters
          </button>
        )}
      </div>

      {/* Data Table */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner spinner-lg"></div>
          <p>Loading stores...</p>
        </div>
      ) : stores.length === 0 ? (
        <div className="empty-state glass-card">
          <div className="empty-state-icon">🏪</div>
          <h3>No stores found</h3>
          <p>Try adjusting your filters or add a new store.</p>
        </div>
      ) : (
        <>
          <div className="table-wrapper glass-card" id="stores-table">
            <table className="data-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('id')} className="sortable">
                    ID {getSortIcon('id')}
                  </th>
                  <th onClick={() => handleSort('name')} className="sortable">
                    Store Name {getSortIcon('name')}
                  </th>
                  <th onClick={() => handleSort('email')} className="sortable">
                    Email {getSortIcon('email')}
                  </th>
                  <th>Address</th>
                  <th>Owner</th>
                  <th>Rating</th>
                  <th onClick={() => handleSort('createdAt')} className="sortable">
                    Created {getSortIcon('createdAt')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {stores.map((store, idx) => (
                  <tr key={store.id} style={{ animationDelay: `${idx * 0.05}s` }}>
                    <td className="td-id">{store.id}</td>
                    <td className="td-name">{store.name}</td>
                    <td className="td-email">{store.email}</td>
                    <td className="td-address" title={store.address}>
                      {store.address?.length > 35
                        ? store.address.substring(0, 35) + '...'
                        : store.address}
                    </td>
                    <td className="td-owner">{store.owner?.name || '—'}</td>
                    <td className="td-rating">
                      <div className="table-rating">
                        <div className="stars-inline">{renderStars(store.averageRating)}</div>
                        <span className="rating-number">
                          {store.averageRating > 0 ? store.averageRating.toFixed(1) : '—'}
                        </span>
                        <span className="rating-count">({store.totalRatings})</span>
                      </div>
                    </td>
                    <td className="td-date">
                      {new Date(store.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pagination" id="stores-pagination">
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
                      <span key={`dots-${p}`} className="pagination-dots">...</span>
                    );
                  }
                  elements.push(
                    <button
                      key={p}
                      className={`btn btn-sm ${p === pagination.page ? 'btn-primary' : 'btn-secondary'}`}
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

      {/* Add Store Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal} id="add-store-modal">
          <div className="modal glass-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Store</h2>
              <button className="btn btn-ghost btn-sm" onClick={closeModal}>✕</button>
            </div>

            {modalServerError && <div className="alert alert-error">{modalServerError}</div>}
            {modalSuccess && <div className="alert alert-success">{modalSuccess}</div>}

            <form onSubmit={handleAddStore} className="modal-form">
              <div className="form-group">
                <label htmlFor="modal-store-name">Store Name</label>
                <input
                  type="text"
                  id="modal-store-name"
                  name="name"
                  placeholder="Min 20 characters"
                  value={modalData.name}
                  onChange={handleModalChange}
                  className={modalErrors.name ? 'error' : ''}
                />
                {modalErrors.name && <div className="form-error">{modalErrors.name}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="modal-store-email">Store Email</label>
                <input
                  type="email"
                  id="modal-store-email"
                  name="email"
                  placeholder="store@example.com"
                  value={modalData.email}
                  onChange={handleModalChange}
                  className={modalErrors.email ? 'error' : ''}
                />
                {modalErrors.email && <div className="form-error">{modalErrors.email}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="modal-store-address">Store Address</label>
                <textarea
                  id="modal-store-address"
                  name="address"
                  placeholder="Enter store address (max 400 chars)"
                  value={modalData.address}
                  onChange={handleModalChange}
                  className={modalErrors.address ? 'error' : ''}
                  rows={2}
                />
                {modalErrors.address && <div className="form-error">{modalErrors.address}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="modal-store-owner">Owner ID</label>
                <input
                  type="number"
                  id="modal-store-owner"
                  name="ownerId"
                  placeholder="Enter Store Owner's user ID"
                  value={modalData.ownerId}
                  onChange={handleModalChange}
                  className={modalErrors.ownerId ? 'error' : ''}
                  min="1"
                />
                {modalErrors.ownerId && <div className="form-error">{modalErrors.ownerId}</div>}
                <div className="form-hint">The user must have the Store Owner role.</div>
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
                    'Create Store'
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

export default AdminStores;
