import { httpClient } from "@/lib/httpClient.js";

export function getCategories() {
  return httpClient.get("categories");
}

export function getBrands() {
  return httpClient.get("brands");
}

export function getStoreBanners() {
  return httpClient.get("banners");
}
