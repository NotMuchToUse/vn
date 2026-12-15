import { onMounted, ref, toRaw } from "vue";
import {
  getEditableBanners,
  updateEditableBanners,
  updateStoreSettings,
} from "@/models/StoreSettingsModel.js";
import { useStorefrontSettingsController } from "@/controllers/useStorefrontSettingsController.js";

const defaultPolicyItems = [
  {
    id: "returns",
    title: "Chính sách đổi trả",
    content: "Thời hạn đổi trả và điều kiện áp dụng cần được cửa hàng xác nhận trước khi công bố.",
  },
  {
    id: "warranty",
    title: "Chính sách bảo hành",
    content: "Thời hạn và điều kiện bảo hành chính hãng chưa được cung cấp.",
  },
  {
    id: "delivery",
    title: "Chính sách giao hàng",
    content: "Khu vực phục vụ, thời gian giao hàng và phí vận chuyển cần được cửa hàng xác nhận.",
  },
  {
    id: "privacy",
    title: "Điều khoản bảo mật",
    content: "Nội dung chính sách bảo mật chính thức chưa được cung cấp.",
  },
];

const cloneData = (value) => JSON.parse(JSON.stringify(value));

export function useAdminStoreSettingsController() {
  const { loadSettings, settings: liveSettings } = useStorefrontSettingsController();
  const settings = ref(cloneData(toRaw(liveSettings.value)));
  const banners = ref(null);
  const policyItems = ref([]);
  const isLoading = ref(true);
  const isSaving = ref(false);
  const errorMessage = ref("");
  const successMessage = ref("");

  async function loadEditorData() {
    isLoading.value = true;
    errorMessage.value = "";
    successMessage.value = "";
    try {
      const [storeSettings, bannerData] = await Promise.all([
        loadSettings({ force: true }),
        getEditableBanners(),
      ]);
      liveSettings.value = { ...liveSettings.value, ...storeSettings };
      settings.value = cloneData(toRaw(liveSettings.value));
      policyItems.value = cloneData(
        toRaw(storeSettings.policies?.length ? storeSettings.policies : defaultPolicyItems),
      );
      banners.value = cloneData({
        ...bannerData,
        heroSlides: bannerData.heroSlides ?? [],
        promoGrid: bannerData.promoGrid ?? [],
        fullBanner: bannerData.fullBanner ?? {
          title: "",
          subtitle: "",
          ctaText: "",
          link: "/products",
          image: "",
        },
      });
    } catch (error) {
      errorMessage.value =
        error instanceof Error ? error.message : "Không thể tải cài đặt cửa hàng.";
    } finally {
      isLoading.value = false;
    }
  }

  function addHeroSlide() {
    banners.value.heroSlides.push({
      id: Date.now(),
      title: "",
      subtitle: "",
      ctaText: "",
      link: "/products",
      image: "",
    });
  }

  function removeHeroSlide(index) {
    banners.value.heroSlides.splice(index, 1);
  }

  function addPromoBanner() {
    banners.value.promoGrid.push({
      id: Date.now(),
      title: "",
      link: "/products",
      image: "",
    });
  }

  function removePromoBanner(index) {
    banners.value.promoGrid.splice(index, 1);
  }

  function addPolicy() {
    policyItems.value.push({
      id: `policy-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: "",
      content: "",
    });
  }

  function removePolicy(index) {
    policyItems.value.splice(index, 1);
  }

  function moveHomeSection(index, offset) {
    const targetIndex = index + offset;
    if (
      targetIndex < 0 ||
      targetIndex >= settings.value.homeSections.length
    ) {
      return;
    }
    const sections = settings.value.homeSections;
    [sections[index], sections[targetIndex]] = [sections[targetIndex], sections[index]];
  }

  async function saveSettings() {
    errorMessage.value = "";
    successMessage.value = "";
    isSaving.value = true;
    try {
      const settingsPayload = {
        ...toRaw(settings.value),
        policies: cloneData(toRaw(policyItems.value)),
      };
      const [savedSettings, savedBanners] = await Promise.all([
        updateStoreSettings(settingsPayload),
        updateEditableBanners(toRaw(banners.value)),
      ]);
      liveSettings.value = { ...liveSettings.value, ...savedSettings };
      settings.value = cloneData(toRaw(liveSettings.value));
      banners.value = savedBanners;
      successMessage.value = "Đã lưu cài đặt và nội dung trang.";
      return true;
    } catch (error) {
      errorMessage.value =
        error instanceof Error ? error.message : "Không thể lưu cài đặt.";
      return false;
    } finally {
      isSaving.value = false;
    }
  }

  onMounted(loadEditorData);

  return {
    addHeroSlide,
    addPolicy,
    addPromoBanner,
    banners,
    errorMessage,
    isLoading,
    isSaving,
    loadEditorData,
    moveHomeSection,
    policyItems,
    removeHeroSlide,
    removePolicy,
    removePromoBanner,
    saveSettings,
    settings,
    successMessage,
  };
}
