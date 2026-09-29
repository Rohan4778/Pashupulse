export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

const getAuthToken = (): string | null => {
  try {
    return localStorage.getItem('pashu_jwt_token');
  } catch {
    return null;
  }
};

export const setAuthToken = (token: string | null): void => {
  try {
    if (token) {
      localStorage.setItem('pashu_jwt_token', token);
    } else {
      localStorage.removeItem('pashu_jwt_token');
    }
  } catch (err) {
    console.error('Failed to store JWT token in localStorage:', err);
  }
};

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getAuthToken();

  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  headers.set('Accept', 'application/json');

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    let errorMsg = `HTTP ${response.status}: ${response.statusText}`;
    try {
      const errJson = await response.json();
      if (errJson.message) errorMsg = errJson.message;
    } catch {}
    throw new Error(errorMsg);
  }

  return response.json() as Promise<ApiResponse<T>>;
}

async function requestFormData<T>(
  url: string,
  formData: FormData,
  customHeaders?: HeadersInit
): Promise<ApiResponse<T>> {
  const token = getAuthToken();
  const headers = new Headers(customHeaders || {});
  headers.set('Accept', 'application/json');

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!response.ok) {
    let errorMsg = `HTTP ${response.status}: ${response.statusText}`;
    try {
      const errJson = await response.json();
      if (errJson.message) errorMsg = errJson.message;
    } catch {}
    throw new Error(errorMsg);
  }

  return response.json() as Promise<ApiResponse<T>>;
}

export const apiClient = {
  get: <T>(url: string, headers?: HeadersInit) =>
    request<T>(url, { method: 'GET', headers }),

  post: <T>(url: string, body: unknown, headers?: HeadersInit) =>
    request<T>(url, { method: 'POST', body: JSON.stringify(body), headers }),

  postFormData: <T>(url: string, formData: FormData, headers?: HeadersInit) =>
    requestFormData<T>(url, formData, headers),

  patch: <T>(url: string, body: unknown, headers?: HeadersInit) =>
    request<T>(url, { method: 'PATCH', body: JSON.stringify(body), headers }),

  delete: <T>(url: string, headers?: HeadersInit) =>
    request<T>(url, { method: 'DELETE', headers }),
};
