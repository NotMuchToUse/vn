import { httpClient } from "@/lib/httpClient.js";
import { adjustProductStockForOrder } from "@/models/ProductModel.js";

export async function createOrder(orderPayload) {
  await adjustProductStockForOrder(orderPayload.items, -1);

  try {
    const orderCode = `SS-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`;
    return await httpClient.post("orders", {
      orderCode,
      ...orderPayload,
      status: "pending",
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    await adjustProductStockForOrder(orderPayload.items, 1).catch(() => {});
    throw error;
  }
}

export function getOrders(userId) {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";
  return httpClient.get(`orders${query}`);
}

export async function cancelOrder(order) {
  if (!order || order.status === "cancelled") {
    return order;
  }
  if (order.status !== "pending") {
    throw new Error("Chỉ có thể hủy đơn hàng đang ở trạng thái chờ xử lý.");
  }
  await adjustProductStockForOrder(order.items ?? [], 1);
  return httpClient.patch(`orders/${encodeURIComponent(order.id)}`, {
    status: "cancelled",
  });
}
