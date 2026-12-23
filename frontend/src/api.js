const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function request(url, options = {}) {
  const response = await fetch(`${API_URL}${url}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export function getItems() {
  return request("/api/items");
}

export function createItem(item) {
  return request("/api/items", {
    method: "POST",
    body: JSON.stringify(item),
  });
}

export function updateItem(id, item) {
  return request(`/api/items/${id}`, {
    method: "PATCH",
    body: JSON.stringify(item),
  });
}

export function deleteItem(id) {
  return request(`/api/items/${id}`, {
    method: "DELETE",
  });
}
