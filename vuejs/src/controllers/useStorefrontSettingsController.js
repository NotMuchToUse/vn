import { ref } from "vue";
import { getStoreSettings } from "@/models/StoreSettingsModel.js";

const settings = ref({
  storeName: "SuperSports",
  logoPrefix: "SUPER",
  logoSuffix: "SPORTS",
  announcement: "Miễn phí giao hàng cho đơn hàng từ 1.500.000₫",
  footerDescription:
    "Cửa hàng giày thể thao chính hãng, đồng hành cùng bạn trong mọi bước chạy và hành trình vận động.",
  phone: "",
  email: "",
  address: "",
  primaryColor: "#0f172a",
  accentColor: "#ccff00",
  policies: [
    {
      id: "returns",
      title: "Chính sách đổi trả 30 ngày",
      content: "Thời hạn đổi trả theo yêu cầu là 30 ngày. Điều kiện áp dụng và quy trình chi tiết cần được cửa hàng xác nhận trước khi công bố.",
    },
    {
      id: "warranty",
      title: "Chính sách bảo hành chính hãng",
      content: "Thời hạn và điều kiện bảo hành chính hãng chưa được cung cấp. Nội dung chính thức sẽ được cập nhật tại đây.",
    },
    {
      id: "delivery",
      title: "Chính sách giao hàng",
      content: "Khu vực phục vụ, thời gian giao hàng và phí vận chuyển cần được cửa hàng xác nhận trước khi công bố.",
    },
    {
      id: "privacy",
      title: "Điều khoản bảo mật",
      content: "Nội dung chính sách bảo mật chính thức chưa được cung cấp. Bản demo hiện lưu một số trạng thái phía trình duyệt và sử dụng json-server local.",
    },
  ],
  homeSections: [
    { id: "hero", label: "Banner chính", enabled: true },
    { id: "brandMarquee", label: "Dải thương hiệu", enabled: true },
    { id: "promoGrid", label: "Banner ưu đãi", enabled: true },
    { id: "featuredProducts", label: "Sản phẩm nổi bật", enabled: true },
    { id: "newProducts", label: "Sản phẩm mới", enabled: true },
    { id: "bestSellerProducts", label: "Sản phẩm bán chạy", enabled: true },
    { id: "fullBanner", label: "Banner toàn chiều rộng", enabled: true },
    { id: "categories", label: "Danh mục", enabled: true },
    { id: "brands", label: "Thương hiệu", enabled: true },
  ],
});
const isLoaded = ref(false);
const isLoading = ref(false);
const loadError = ref("");
let pendingLoad;

export function useStorefrontSettingsController() {
  async function loadSettings({ force = false } = {}) {
    if (pendingLoad && !force) return pendingLoad;
    if (isLoaded.value && !force) return settings.value;

    isLoading.value = true;
    loadError.value = "";
    pendingLoad = getStoreSettings()
      .then((data) => {
        settings.value = { ...settings.value, ...data };
        isLoaded.value = true;
        return settings.value;
      })
      .catch((error) => {
        loadError.value =
          error instanceof Error ? error.message : "Không thể tải cài đặt cửa hàng.";
        throw error;
      })
      .finally(() => {
        isLoading.value = false;
        pendingLoad = null;
      });

    return pendingLoad;
  }

  return {
    isLoaded,
    isLoading,
    loadError,
    loadSettings,
    settings,
  };
}
