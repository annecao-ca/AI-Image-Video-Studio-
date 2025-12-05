export const API_BASE_URL = "http://localhost:8000";

export const endpoints = {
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
  }
};
