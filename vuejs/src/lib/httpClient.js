const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:3000";

function getAccessToken() {
  return localStorage.getItem("accessToken");
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  const token = getAccessToken();

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(new URL(path, `${API_BASE_URL}/`), {
    ...options,
    headers,
  });

  if (!response.ok) {
    const responseText = await response.text();
    let message = responseText || `Yêu cầu thất bại (HTTP ${response.status}).`;

    try {
      const errorBody = JSON.parse(responseText);
      if (typeof errorBody === "string") {
        message = errorBody;
      } else if (typeof errorBody.message === "string") {
        message = errorBody.message;
      }
    } catch {
      if (!responseText) {
        message = `Yêu cầu thất bại (HTTP ${response.status}).`;
      }
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  const responseText = await response.text();
  return responseText ? JSON.parse(responseText) : null;
}

export const httpClient = {
  delete(path) {
    return request(path, { method: "DELETE" });
  },
  get(path) {
    return request(path);
  },
  patch(path, data) {
    return request(path, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },
  post(path, data) {
    return request(path, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
  put(path, data) {
    return request(path, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};
