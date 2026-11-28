import { httpClient } from "@/lib/httpClient.js";

export function createOrder({ items, total, shippingAddress, userId }) {
  return httpClient.post("orders", {
    items,
    total,
    shippingAddress,
    userId,
    status: "pending",
    createdAt: new Date().toISOString(),
  });
}

export function getOrders(userId) {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";
  return httpClient.get(`orders${query}`);
}
