import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './UserStores.css';

function UserStores() {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState({ name: '', address: '' });
  const [ratingStates, setRatingStates] = useState({});

  const fetchStores = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = { page, limit: pagination.limit };
      if (search.name) params.name = search.name;
      if (search.address) params.address = search.address;

      const res = await api.get('/stores', { params });
      setStores(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError('Failed to load stores.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, pagination.limit]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const submitRating = async (storeId, ratingValue) => {
    setRatingStates((prev) => ({ ...prev, [storeId]: { loading: true, error: '' } }));
    try {
      await api.post('/ratings', { storeId, ratingValue });
      // Refresh stores to get updated average
      await fetchStores(pagination.page);
      setRatingStates((prev) => ({
        ...prev,
        [storeId]: { loading: false, error: '', success: true },
      }));
      setTimeout(() => {
        setRatingStates((prev) => ({ ...prev, [storeId]: { ...prev[storeId], success: false } }));
      }, 2000);
    } catch (err) {
      setRatingStates((prev) => ({
        ...prev,
        [storeId]: {
          loading: false,
          error: err.response?.data?.message || 'Failed to submit rating.',
        },
      }));
    }
  };

  const renderInteractiveStars = (store) => {
    const [hover, setHover] = useState(0);
    const userRating = store.userRating?.ratingValue || 0;
    const ratingState = ratingStates[store.id] || {};

    return (
      <div className="interactive-rating">
        <div className="interactive-stars" id={`rating-stars-${store.id}`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              className={`interactive-star ${
                (hover || userRating) >= star ? 'active' : ''
              } ${hover >= star ? 'hover' : ''}`}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              onClick={() => submitRating(store.id, star)}
              disabled={ratingState.loading}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            >
              ★
            </button>
          ))}
        </div>
        {ratingState.loading && (
          <span className="rating-status">
            <div className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }}></div>
          </span>
        )}
        {ratingState.success && (
          <span className="rating-status rating-saved">✓ Saved</span>
        )}
        {ratingState.error && (
          <span className="rating-status rating-error">{ratingState.error}</span>
        )}
        {userRating > 0 && !ratingState.loading && !ratingState.success && (
          <span className="your-rating-label">Your rating: {userRating}/5</span>
        )}
      </div>
    );
  };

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

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <h1>Discover Stores</h1>
        <p>Browse, search, and rate your favorite stores</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Search Bar */}
      <div className="glass-card search-bar" id="store-search">
        <div className="search-grid">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by store name..."
              value={search.name}
              onChange={(e) => setSearch((prev) => ({ ...prev, name: e.target.value }))}
              className="search-input"
              id="search-store-name"
            />
          </div>
          <div className="search-input-wrapper">
            <span className="search-icon">📍</span>
            <input
              type="text"
              placeholder="Search by address..."
              value={search.address}
              onChange={(e) => setSearch((prev) => ({ ...prev, address: e.target.value }))}
              className="search-input"
              id="search-store-address"
            />
          </div>
        </div>
      </div>

      {/* Store Cards */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner spinner-lg"></div>
          <p>Loading stores...</p>
        </div>
      ) : stores.length === 0 ? (
        <div className="empty-state glass-card">
          <div className="empty-state-icon">🏪</div>
          <h3>No stores found</h3>
          <p>Try adjusting your search or check back later.</p>
        </div>
      ) : (
        <>
          <div className="store-grid" id="store-cards">
            {stores.map((store, idx) => (
              <StoreCard
                key={store.id}
                store={store}
                index={idx}
                ratingStates={ratingStates}
                submitRating={submitRating}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination stores-pagination" id="stores-pagination">
              <span className="pagination-info">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} stores)
              </span>
              <div className="pagination-buttons">
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchStores(pagination.page - 1)}
                >
                  ← Previous
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchStores(pagination.page + 1)}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Extracted StoreCard component to allow useState in star rating
function StoreCard({ store, index, ratingStates, submitRating }) {
  const [hover, setHover] = useState(0);
  const userRating = store.userRating?.ratingValue || 0;
  const ratingState = ratingStates[store.id] || {};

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

  return (
    <div
      className="store-card glass-card"
      style={{ animationDelay: `${index * 0.08}s` }}
      id={`store-card-${store.id}`}
    >
      <div className="store-card-header">
        <div className="store-card-icon">🏪</div>
        <div className="store-card-title">
          <h3>{store.name}</h3>
          <span className="store-card-email">{store.email}</span>
        </div>
      </div>

      <div className="store-card-address">
        <span className="store-detail-icon">📍</span>
        {store.address}
      </div>

      <div className="store-card-rating">
        <div className="overall-rating">
          <div className="overall-stars">{renderStars(store.averageRating)}</div>
          <span className="overall-value">
            {store.averageRating > 0 ? store.averageRating.toFixed(1) : 'No ratings'}
          </span>
          <span className="overall-count">({store.totalRatings} reviews)</span>
        </div>
      </div>

      <div className="store-card-divider"></div>

      <div className="your-rating-section">
        <label className="your-rating-title">Your Rating</label>
        <div className="interactive-stars" id={`rating-stars-${store.id}`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              className={`interactive-star ${
                (hover || userRating) >= star ? 'active' : ''
              } ${hover >= star ? 'hover' : ''}`}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              onClick={() => submitRating(store.id, star)}
              disabled={ratingState.loading}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            >
              ★
            </button>
          ))}
        </div>
        {ratingState.loading && (
          <span className="rating-status">
            <div className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }}></div>
            Saving...
          </span>
        )}
        {ratingState.success && (
          <span className="rating-status rating-saved">✓ Rating saved!</span>
        )}
        {ratingState.error && (
          <span className="rating-status rating-error">{ratingState.error}</span>
        )}
      </div>
    </div>
  );
}

export default UserStores;
