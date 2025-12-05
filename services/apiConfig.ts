export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const endpoints = {
  // Core Production
  script: {
    generate: `${API_BASE_URL}/api/script/generate`,
  },
  news: {
    generate: `${API_BASE_URL}/api/news/generate`,
  },
  viral: {
    analyze: `${API_BASE_URL}/api/viral/analyze`,
  },
  storyboard: {
    generate: `${API_BASE_URL}/api/storyboard/generate`,
  },
  plan: {
    transform: `${API_BASE_URL}/api/plan/transform`,
  },
  video: {
    generate: `${API_BASE_URL}/api/video/generate`,
  },

  // Creative Strategy
  matrix: {
    generate: `${API_BASE_URL}/api/matrix/generate`,
  },
  trends: {
    analyze: `${API_BASE_URL}/api/trends/analyze`,
  },

  // Specialized Production
  realEstate: {
    script: `${API_BASE_URL}/api/realestate/script`,
  },
  story: {
    generate: `${API_BASE_URL}/api/story/generate`,
  },
  podcast: {
    analyze: `${API_BASE_URL}/api/podcast/analyze`,
  },

  // Audio & Character
  music: {
    generate: `${API_BASE_URL}/api/music/generate`,
  },
  character: {
    analyze: `${API_BASE_URL}/api/character/analyze`,
  },

  // Batch & Social
  batch: {
    scripts: `${API_BASE_URL}/api/batch/scripts`,
  },
  social: {
    captions: `${API_BASE_URL}/api/social/captions`,
  },

  // AI Assistant
  chat: `${API_BASE_URL}/api/chat`,
  templates: {
    recommend: `${API_BASE_URL}/api/templates/recommend`,
  },

  // Analytics & System
  analytics: {
    summary: `${API_BASE_URL}/api/analytics/summary`,
  },
  models: {
    status: `${API_BASE_URL}/api/models/status`,
  },
  health: `${API_BASE_URL}/health`,
};

// API Helper Functions
export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const response = await fetch(endpoint, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }

  return response.json();
}

export async function postApi<T>(endpoint: string, data: any): Promise<T> {
  return fetchApi<T>(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getApi<T>(endpoint: string): Promise<T> {
  return fetchApi<T>(endpoint, {
    method: 'GET',
  });
}
