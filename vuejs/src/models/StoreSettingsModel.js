import { httpClient } from "@/lib/httpClient.js";

const STOREFRONT_ID = "storefront";

export function getStoreSettings() {
  return httpClient.get(`settings/${STOREFRONT_ID}`);
}

export function updateStoreSettings(settings) {
  return httpClient.patch(`settings/${STOREFRONT_ID}`, settings);
}

export function getEditableBanners() {
  return httpClient.get("banners");
}

export function updateEditableBanners(banners) {
  return httpClient.patch("banners", banners);
}
