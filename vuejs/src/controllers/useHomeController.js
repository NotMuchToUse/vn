import { computed, onMounted, ref } from "vue";
import { getBrands, getCategories, getStoreBanners } from "@/models/CategoryModel.js";
import { getProducts } from "@/models/ProductModel.js";

export function useHomeController() {
  const products = ref([]);
  const categories = ref([]);
  const brands = ref([]);
  const banners = ref(null);
  const isLoading = ref(true);
  const loadError = ref("");

  const featuredProducts = computed(() =>
    products.value.filter((product) => product.isFeatured),
  );
  const newProducts = computed(() =>
    products.value.filter((product) => product.isNew),
  );
  const bestSellerProducts = computed(() =>
    products.value.filter((product) => product.isBestSeller),
  );

  async function loadHomeData() {
    isLoading.value = true;
    loadError.value = "";

    try {
      const [productData, categoryData, brandData, bannerData] = await Promise.all([
        getProducts(),
        getCategories(),
        getBrands(),
        getStoreBanners(),
      ]);
      products.value = productData;
      categories.value = categoryData;
      brands.value = brandData;
      banners.value = bannerData;
    } catch (error) {
      loadError.value =
        error instanceof Error ? error.message : "Không thể tải dữ liệu trang chủ.";
    } finally {
      isLoading.value = false;
    }
  }

  onMounted(loadHomeData);

  return {
    banners,
    bestSellerProducts,
    brands,
    categories,
    featuredProducts,
    isLoading,
    loadError,
    loadHomeData,
    newProducts,
  };
}
