import { ref } from "vue";
import { getBrands, getCategories } from "@/models/CategoryModel.js";

const sports = ref([
  { label: "Giày chạy bộ", slug: "running" },
  { label: "Giày đá bóng", slug: "football" },
  { label: "Giày thời trang", slug: "lifestyle" },
  { label: "Môn thể thao khác", slug: "other-sports" },
]);
const brands = ref([
  { label: "Nike", slug: "nike" },
  { label: "Adidas", slug: "adidas" },
  { label: "On Running", slug: "on-running" },
  { label: "Puma", slug: "puma" },
  { label: "New Balance", slug: "new-balance" },
  { label: "ASICS", slug: "asics" },
  { label: "Under Armour", slug: "under-armour" },
  { label: "Hoka", slug: "hoka" },
  { label: "Skechers", slug: "skechers" },
  { label: "Converse", slug: "converse" },
]);
const loadError = ref("");
const isLoaded = ref(false);
let pendingLoad;

export function useCatalogNavigationController() {
  async function loadCatalogOptions({ force = false } = {}) {
    if (pendingLoad && !force) return pendingLoad;
    if (isLoaded.value && !force) return;
    loadError.value = "";
    pendingLoad = Promise.all([getCategories(), getBrands()])
      .then(([categories, catalogBrands]) => {
        sports.value = categories.map(({ name, slug }) => ({ label: name, slug }));
        brands.value = catalogBrands.map(({ name, slug }) => ({ label: name, slug }));
        isLoaded.value = true;
      })
      .catch((error) => {
        loadError.value =
          error instanceof Error ? error.message : "Không thể tải danh mục điều hướng.";
        throw error;
      })
      .finally(() => {
        pendingLoad = null;
      });
    return pendingLoad;
  }

  return {
    brands,
    isLoaded,
    loadCatalogOptions,
    loadError,
    sports,
  };
}
