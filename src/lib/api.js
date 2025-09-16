const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

/**
 * Configuration pour les requêtes API
 */
const defaultHeaders = {
  'Content-Type': 'application/json',
};

/**
 * Classe d'erreur personnalisée pour les API
 */
class ApiError extends Error {
  constructor(message, status = 0, details = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }

  isValidationError() {
    return this.status === 400;
  }

  isAuthError() {
    return this.status === 401 || this.status === 403;
  }

  isServerError() {
    return this.status >= 500;
  }

  isNetworkError() {
    return this.status === 0;
  }
}

/**
 * Classe principale pour gérer les appels API
 */
class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.defaultHeaders = defaultHeaders;
  }

  /**
   * Méthode générique pour les requêtes HTTP
   */
  async request(endpoint, options = {}) {
    // Supporter aussi les endpoints absolus (ex: `${API_URL}/process`)
    const url = (typeof endpoint === 'string' && endpoint.startsWith('http')) ? endpoint : `${this.baseURL}${endpoint}`;

    const config = {
      headers: {
        ...this.defaultHeaders,
        ...options.headers,
      },
      ...options,
    };

    // If sending FormData, let the browser set the correct Content-Type
    if (config.body instanceof FormData && config.headers['Content-Type']) {
      delete config.headers['Content-Type'];
    }

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          errorData.error || `HTTP Error: ${response.status}`,
          response.status,
          errorData
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      throw new ApiError(
        `Erreur de connexion: ${error.message}`,
        0,
        { originalError: error.message }
      );
    }
  }

  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url, { method: 'GET' });
  }

  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  async uploadFile(endpoint, file, additionalData = {}) {
    const formData = new FormData();
    formData.append('file', file);
    Object.keys(additionalData).forEach((key) => {
      formData.append(key, additionalData[key]);
    });

    return this.request(endpoint, {
      method: 'POST',
      headers: {},
      body: formData,
    });
  }

  // Spécifiques à l'app
  async getStatus() {
    return this.get('/status');
  }

  async processImage(file) {
    // Utiliser l'URL racine si le endpoint /process n'est pas sous /api
    // Permettre aussi d'envoyer des champs additionnels si besoin
    return this.uploadFile(`${API_BASE_URL}/process`, file);
  }

  async getResults(filename) {
    // This endpoint is not under /api in your Flask app
    const res = await fetch(`${API_URL}/results/${encodeURIComponent(filename)}`, { cache: 'no-store' });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new ApiError(errorData.error || `HTTP Error: ${res.status}` , res.status, errorData);
    }
    return res.json();
  }

  async saveToDatabase(data) {
    return this.post('/save_db', data);
  }

  async updateDatabase(data) {
    return this.post('/update_db', data);
  }

  getDownloadUrl(filename) {
    return `${process.env.NEXT_PUBLIC_API_URL}/download/${filename}`;
  }

  getViewUrl(filename) {
    return `${process.env.NEXT_PUBLIC_API_URL}/view/${filename}`;
  }
}

/**
 * Utilitaires pour la validation des fichiers
 */
export const FileUtils = {
  isValidFile(file) {
    const maxSize = parseInt(process.env.NEXT_PUBLIC_MAX_FILE_SIZE) || 16777216;
    const allowedTypes = process.env.NEXT_PUBLIC_ALLOWED_FILE_TYPES?.split(',') || [
      'image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/bmp', 'image/tiff'
    ];

    if (file.size > maxSize) {
      throw new Error(`Fichier trop volumineux. Taille maximale: ${this.formatFileSize(maxSize)}`);
    }

    if (!allowedTypes.includes(file.type)) {
      throw new Error(`Type de fichier non autorisé. Types acceptés: ${allowedTypes.join(', ')}`);
    }

    return true;
  },

  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
};

export const apiService = new ApiService();
export { ApiError };

export const debugLog = (message, data = null) => {
  if (process.env.NEXT_PUBLIC_DEBUG_MODE === 'true') {
    // eslint-disable-next-line no-console
    console.log(`[API Debug] ${message}`, data);
  }
};


