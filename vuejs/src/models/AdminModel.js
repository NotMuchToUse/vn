import { httpClient } from "@/lib/httpClient.js";

const resourceEndpoints = {
  categories: "categories",
  brands: "brands",
  orders: "orders",
};

export async function getAdminResource(resource) {
  if (resource === "users") {
    const users = await httpClient.get("users");
    return users.map(({ password, ...user }) => user);
  }
  const endpoint = resourceEndpoints[resource];
  if (!endpoint) throw new Error("Loại dữ liệu quản trị không hợp lệ.");
  return httpClient.get(endpoint);
}

export async function createAdminResource(resource, data) {
  if (resource === "users") {
    const session = await httpClient.post("register", {
      name: data.name,
      email: data.email,
      password: data.password,
      role: "user",
    });
    const { password, ...user } = session.user;
    return user;
  }
  const endpoint = resourceEndpoints[resource];
  if (!endpoint || resource === "orders") {
    throw new Error("Không hỗ trợ tạo dữ liệu cho loại này.");
  }
  return httpClient.post(endpoint, data);
}

export async function updateAdminResource(resource, id, data) {
  const endpoint = resourceEndpoints[resource] ?? (resource === "users" ? "users" : null);
  if (!endpoint || resource === "orders" && Object.keys(data).some((key) => key !== "status")) {
    throw new Error("Không hỗ trợ cập nhật dữ liệu cho loại này.");
  }
  const result = await httpClient.patch(`${endpoint}/${encodeURIComponent(id)}`, data);
  if (resource !== "users") return result;
  const { password, ...user } = result;
  return user;
}

export function deleteAdminResource(resource, id) {
  const endpoint = resourceEndpoints[resource] ?? (resource === "users" ? "users" : null);
  if (!endpoint) throw new Error("Không hỗ trợ xóa dữ liệu cho loại này.");
  return httpClient.delete(`${endpoint}/${encodeURIComponent(id)}`);
}
