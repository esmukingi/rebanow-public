/**
 * RebaNow Frontend API Client
 * Shared across all public pages
 */
const API_BASE = 'https://rebanow.onrender.com/api';

const RebaNowAPI = {
  /**
   * Generic fetch wrapper with error handling
   */
  async request(endpoint, options = {}) {
    try {
      const url = `${API_BASE}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error.message);
      throw error;
    }
  },

  // ============================================
  // MOVIES
  // ============================================
  async getMovies(page = 1, limit = 20) {
    return this.request(`/movies?page=${page}&limit=${limit}`);
  },

  async getMovie(id) {
    return this.request(`/movies/${id}`);
  },

  async getTrending(page = 1, limit = 10) {
    return this.request(`/movies/trending?page=${page}&limit=${limit}`);
  },

  async getLatest(page = 1, limit = 10) {
    return this.request(`/movies/latest?page=${page}&limit=${limit}`);
  },

  async getFeatured() {
    return this.request('/movies/featured');
  },

  /**
   * Increment view count when user clicks Watch Now
   * This should be called BEFORE loading the YouTube iframe
   */
  async incrementView(movieId) {
    return this.request(`/movies/${movieId}/increment-view`, { method: 'POST' });
  },

  // Legacy method - redirects to incrementView
  async recordView(movieId) {
    return this.incrementView(movieId);
  },

  // ============================================
  // COMMENTS
  // ============================================
  async getComments(movieId, page = 1) {
    return this.request(`/movies/${movieId}/comments?page=${page}`);
  },

  async addComment(movieId, { author_name, content, rating }) {
    return this.request(`/movies/${movieId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ author_name, content, rating }),
    });
  },

  // ============================================
  // CATEGORIES
  // ============================================
  async getCategories() {
    return this.request('/categories');
  },

  async getCategoryMovies(categoryId, page = 1) {
    return this.request(`/categories/${categoryId}/movies?page=${page}`);
  },

  // ============================================
  // SEARCH
  // ============================================
  async search(query, filters = {}) {
    const params = new URLSearchParams({ q: query, ...filters });
    return this.request(`/search?${params.toString()}`);
  },

  // ============================================
  // WHATSAPP SUBSCRIPTION
  // ============================================
  async subscribeWhatsApp(phone, countryCode) {
    return this.request('/subscribe/whatsapp', {
      method: 'POST',
      body: JSON.stringify({ phone, country_code: countryCode }),
    });
  },
};

/**
 * Helper: Generate star rating HTML from numeric rating
 */
function ratingStarsHTML(rating) {
  if (!rating) return '☆☆☆☆☆';
  const full = Math.floor(rating);
  const empty = 5 - full;
  return '★'.repeat(full) + '☆'.repeat(empty);
}

/**
 * Helper: Format views count
 */
function formatViews(count) {
  if (!count) return '0';
  if (count >= 1000000) return (count / 1000000).toFixed(1) + 'M';
  if (count >= 1000) return (count / 1000).toFixed(1) + 'k';
  return count.toString();
}

/**
 * Helper: Format duration
 */
function formatDuration(minutes) {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/**
 * Helper: Time ago
 */
function timeAgo(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return Math.floor(seconds / 60) + ' minutes ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + ' hours ago';
  if (seconds < 604800) return Math.floor(seconds / 86400) + ' days ago';
  if (seconds < 2592000) return Math.floor(seconds / 604800) + ' weeks ago';
  return date.toLocaleDateString();
}
