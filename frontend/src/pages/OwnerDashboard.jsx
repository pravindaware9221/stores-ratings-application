import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './OwnerDashboard.css';

function OwnerDashboard() {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedStore, setExpandedStore] = useState(null);
  const [storeRatings, setStoreRatings] = useState({});
  const [ratingsLoading, setRatingsLoading] = useState({});

  useEffect(() => {
    fetchOwnerStores();
  }, []);

  const fetchOwnerStores = async () => {
    try {
      setLoading(true);
      // Fetch all stores and filter by the current owner
      const res = await api.get('/stores', { params: { limit: 100 } });
      const ownerStores = res.data.data.filter(
        (store) => store.ownerId === user.id
      );
      setStores(ownerStores);
    } catch (err) {
      setError('Failed to load your stores.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStoreRatings = async (storeId) => {
    if (storeRatings[storeId]) return; // Already fetched
    setRatingsLoading((prev) => ({ ...prev, [storeId]: true }));
    try {
      const res = await api.get(`/ratings/store/${storeId}`);
      setStoreRatings((prev) => ({ ...prev, [storeId]: res.data.data }));
    } catch (err) {
      console.error('Failed to load ratings:', err);
    } finally {
      setRatingsLoading((prev) => ({ ...prev, [storeId]: false }));
    }
  };

  const toggleExpand = (storeId) => {
    if (expandedStore === storeId) {
      setExpandedStore(null);
    } else {
      setExpandedStore(storeId);
      fetchStoreRatings(storeId);
    }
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

  // Compute summary stats
  const totalStores = stores.length;
  const totalRatings = stores.reduce((sum, s) => sum + (s.totalRatings || 0), 0);
  const overallAverage =
    totalRatings > 0
      ? stores.reduce((sum, s) => sum + (s.averageRating || 0) * (s.totalRatings || 0), 0) / totalRatings
      : 0;

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner spinner-lg"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <h1>Store Owner Dashboard</h1>
        <p>Manage your stores and track customer feedback</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Summary Stats */}
      <div className="owner-stats-grid" id="owner-stats">
        <div className="stat-card stat-card-purple" id="owner-stat-stores">
          <div className="stat-card-glow"></div>
          <div className="stat-icon">🏪</div>
          <div className="stat-content">
            <div className="stat-value">{totalStores}</div>
            <div className="stat-label">My Stores</div>
          </div>
          <div className="stat-decoration">
            <svg viewBox="0 0 100 40" preserveAspectRatio="none">
              <path d="M0,35 Q25,10 50,25 T100,15" stroke="currentColor" fill="none" strokeWidth="2" opacity="0.3" />
            </svg>
          </div>
        </div>

        <div className="stat-card stat-card-blue" id="owner-stat-ratings">
          <div className="stat-card-glow"></div>
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <div className="stat-value">{totalRatings}</div>
            <div className="stat-label">Total Reviews</div>
          </div>
          <div className="stat-decoration">
            <svg viewBox="0 0 100 40" preserveAspectRatio="none">
              <path d="M0,20 Q30,5 50,30 T100,20" stroke="currentColor" fill="none" strokeWidth="2" opacity="0.3" />
            </svg>
          </div>
        </div>

        <div className="stat-card stat-card-cyan" id="owner-stat-average">
          <div className="stat-card-glow"></div>
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <div className="stat-value">{overallAverage > 0 ? overallAverage.toFixed(1) : '—'}</div>
            <div className="stat-label">Avg Rating</div>
          </div>
          <div className="stat-decoration">
            <svg viewBox="0 0 100 40" preserveAspectRatio="none">
              <path d="M0,30 Q20,10 50,20 T100,10" stroke="currentColor" fill="none" strokeWidth="2" opacity="0.3" />
            </svg>
          </div>
        </div>
      </div>

      {/* Store List */}
      {stores.length === 0 ? (
        <div className="empty-state glass-card">
          <div className="empty-state-icon">🏪</div>
          <h3>No stores yet</h3>
          <p>You don't have any stores assigned to you. Contact an admin to create a store for your account.</p>
        </div>
      ) : (
        <div className="owner-stores-list" id="owner-stores-list">
          {stores.map((store, idx) => (
            <div
              key={store.id}
              className={`owner-store-card glass-card ${expandedStore === store.id ? 'expanded' : ''}`}
              style={{ animationDelay: `${idx * 0.1}s` }}
              id={`owner-store-${store.id}`}
            >
              {/* Store Header */}
              <div className="owner-store-header" onClick={() => toggleExpand(store.id)}>
                <div className="owner-store-info">
                  <div className="owner-store-icon">🏪</div>
                  <div className="owner-store-details">
                    <h3>{store.name}</h3>
                    <span className="owner-store-email">{store.email}</span>
                  </div>
                </div>
                <div className="owner-store-meta">
                  <div className="owner-store-rating">
                    <div className="owner-rating-stars">{renderStars(store.averageRating)}</div>
                    <span className="owner-rating-value">
                      {store.averageRating > 0 ? store.averageRating.toFixed(1) : 'No ratings'}
                    </span>
                    <span className="owner-rating-count">({store.totalRatings} reviews)</span>
                  </div>
                  <button
                    className="owner-expand-btn"
                    aria-label={expandedStore === store.id ? 'Collapse' : 'Expand'}
                  >
                    {expandedStore === store.id ? '▲' : '▼'}
                  </button>
                </div>
              </div>

              {/* Store Address */}
              <div className="owner-store-address">
                <span className="owner-address-icon">📍</span>
                {store.address}
              </div>

              {/* Expanded: Ratings List */}
              {expandedStore === store.id && (
                <div className="owner-ratings-section">
                  <div className="owner-ratings-divider"></div>
                  <h4 className="owner-ratings-title">Customer Reviews</h4>

                  {ratingsLoading[store.id] ? (
                    <div className="loading-container" style={{ minHeight: 100 }}>
                      <div className="spinner"></div>
                      <p>Loading reviews...</p>
                    </div>
                  ) : storeRatings[store.id]?.ratings?.length > 0 ? (
                    <div className="owner-ratings-list">
                      {storeRatings[store.id].ratings.map((r) => (
                        <div key={r.id} className="owner-rating-item">
                          <div className="owner-rating-user">
                            <div className="owner-rating-avatar">
                              {r.userName?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                            <div className="owner-rating-user-info">
                              <span className="owner-rating-name">{r.userName}</span>
                              <span className="owner-rating-email">{r.userEmail}</span>
                            </div>
                          </div>
                          <div className="owner-rating-stars-small">
                            {renderStars(r.ratingValue)}
                            <span className="owner-rating-value-small">{r.ratingValue}/5</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="owner-no-ratings">
                      <span>📭</span>
                      <p>No reviews yet for this store.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default OwnerDashboard;
