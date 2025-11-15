import { useState, useEffect, FormEvent } from 'react';
import { playlistsApi } from '../services/api';
import './Playlists.css';

interface Playlist {
  _id: string;
  name: string;
  itemCount: number;
}

interface PlaylistsResponse {
  playlists: Playlist[];
  total: number;
  page: number;
  limit: number;
}

const Playlists = () => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);

  // Form state
  const [formName, setFormName] = useState('');
  const [formUrls, setFormUrls] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchPlaylists = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await playlistsApi.getPlaylists({ search, page, limit });
      const data: PlaylistsResponse = response.data;
      setPlaylists(data.playlists);
      setTotal(data.total);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch playlists');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaylists();
  }, [page, search]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Parse URLs from textarea (one per line)
    const urlLines = formUrls
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    // Validate max 10 URLs
    if (urlLines.length > 10) {
      setFormError('Maximum 10 URLs allowed');
      return;
    }

    // Validate each URL
    const invalidUrls: string[] = [];
    urlLines.forEach(url => {
      try {
        const urlObj = new URL(url);
        if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
          invalidUrls.push(url);
        }
      } catch {
        invalidUrls.push(url);
      }
    });

    if (invalidUrls.length > 0) {
      setFormError(`Invalid URLs: ${invalidUrls.join(', ')}`);
      return;
    }

    setSubmitting(true);
    try {
      await playlistsApi.createPlaylist({
        name: formName,
        itemUrls: urlLines.length > 0 ? urlLines : undefined
      });
      setFormName('');
      setFormUrls('');
      fetchPlaylists(); // Refresh list
    } catch (err: any) {
      setFormError(err.response?.data?.error || 'Failed to create playlist');
    } finally {
      setSubmitting(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="playlists-page">
      <h1>Playlists</h1>

      <div className="playlists-content">
        <div className="playlists-form-section">
          <h2>Create New Playlist</h2>
          <form onSubmit={handleSubmit} className="playlist-form">
            <div className="form-group">
              <label htmlFor="playlist-name">Name *</label>
              <input
                id="playlist-name"
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                disabled={submitting}
                placeholder="Enter playlist name"
              />
            </div>
            <div className="form-group">
              <label htmlFor="playlist-urls">
                URLs (one per line, optional, max 10)
              </label>
              <textarea
                id="playlist-urls"
                value={formUrls}
                onChange={(e) => setFormUrls(e.target.value)}
                disabled={submitting}
                placeholder="https://example.com/video1.mp4&#10;https://example.com/image1.jpg"
                rows={6}
              />
            </div>
            {formError && (
              <div className="error-message" role="alert">{formError}</div>
            )}
            <button type="submit" disabled={submitting} className="submit-button">
              {submitting ? 'Creating...' : 'Create Playlist'}
            </button>
          </form>
        </div>

        <div className="playlists-list-section">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search playlists by name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="search-input"
            />
          </div>

          {error && <div className="error-message" role="alert">{error}</div>}

          {loading ? (
            <div className="loading">Loading playlists...</div>
          ) : playlists.length === 0 ? (
            <div className="empty-state">No playlists found</div>
          ) : (
            <>
              <div className="playlists-list">
                {playlists.map((playlist) => (
                  <div key={playlist._id} className="playlist-card">
                    <div className="playlist-name">{playlist.name}</div>
                    <div className="playlist-item-count">
                      {playlist.itemCount} item{playlist.itemCount !== 1 ? 's' : ''}
                    </div>
                  </div>
                ))}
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
      </div>
    </div>
  );
};

export default Playlists;

