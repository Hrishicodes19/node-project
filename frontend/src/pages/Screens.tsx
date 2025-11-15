import { useState, useEffect } from 'react';
import { screensApi } from '../services/api';
import './Screens.css';

interface Screen {
  _id: string;
  name: string;
  isActive: boolean;
}

interface ScreensResponse {
  screens: Screen[];
  total: number;
  page: number;
  limit: number;
}

const Screens = () => {
  const [screens, setScreens] = useState<Screen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  const fetchScreens = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await screensApi.getScreens({ search, page, limit });
      const data: ScreensResponse = response.data;
      setScreens(data.screens);
      setTotal(data.total);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch screens');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScreens();
  }, [page, search]);

  const handleToggle = async (screen: Screen) => {
    const screenId = screen._id;
    const originalState = screen.isActive;

    // Optimistic update
    setScreens(prevScreens =>
      prevScreens.map(s =>
        s._id === screenId ? { ...s, isActive: !s.isActive } : s
      )
    );
    setTogglingIds(prev => new Set(prev).add(screenId));

    try {
      await screensApi.toggleScreen(screenId);
      // Success - state already updated optimistically
    } catch (err: any) {
      // Rollback on error
      setScreens(prevScreens =>
        prevScreens.map(s =>
          s._id === screenId ? { ...s, isActive: originalState } : s
        )
      );
      setError(err.response?.data?.error || 'Failed to toggle screen');
    } finally {
      setTogglingIds(prev => {
        const next = new Set(prev);
        next.delete(screenId);
        return next;
      });
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="screens-page">
      <h1>Screens</h1>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search screens by name..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1); // Reset to first page on search
          }}
          className="search-input"
        />
      </div>

      {error && <div className="error-message" role="alert">{error}</div>}

      {loading ? (
        <div className="loading">Loading screens...</div>
      ) : screens.length === 0 ? (
        <div className="empty-state">No screens found</div>
      ) : (
        <>
          <div className="table-container">
            <table className="screens-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {screens.map((screen) => (
                  <tr key={screen._id}>
                    <td>{screen.name}</td>
                    <td>
                      <span className={`status-badge ${screen.isActive ? 'active' : 'inactive'}`}>
                        {screen.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggle(screen)}
                        disabled={togglingIds.has(screen._id)}
                        className="toggle-button"
                        aria-label={`Toggle ${screen.name} to ${screen.isActive ? 'inactive' : 'active'}`}
                      >
                        {togglingIds.has(screen._id)
                          ? 'Toggling...'
                          : screen.isActive
                          ? 'Deactivate'
                          : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="pagination-button"
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {page} of {totalPages} ({total} total)
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="pagination-button"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Screens;

