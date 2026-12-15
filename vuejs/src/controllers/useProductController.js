import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getBrands, getCategories } from "@/models/CategoryModel.js";
import { getProductById, getProducts } from "@/models/ProductModel.js";
import { addToCart, getCartItems } from "@/models/CartModel.js";

export function useProductController() {
  const route = useRoute();
  const router = useRouter();
  const products = ref([]);
  const categories = ref([]);
  const brands = ref([]);
  const searchQuery = ref("");
  const selectedCategory = ref("");
  const selectedBrand = ref("");
  const selectedGender = ref("");
  const minPrice = ref("");
  const maxPrice = ref("");
  const sizeSystem = ref("us");
  const selectedSize = ref("");
  const currentPage = ref(1);
  const pageSize = 12;
  const isLoading = ref(true);
  const loadError = ref("");
  let isApplyingRouteQuery = false;

  const filteredProducts = computed(() => {
    const query = searchQuery.value.trim().toLocaleLowerCase("vi");
    const lowerPrice = Number(minPrice.value) || 0;
    const upperPrice = Number(maxPrice.value) || Number.POSITIVE_INFINITY;

    return products.value.filter((product) => {
      const matchesQuery =
        !query ||
        `${product.name} ${product.brandName} ${product.sku}`
          .toLocaleLowerCase("vi")
          .includes(query);
      const matchesCategory =
        !selectedCategory.value || product.categorySlug === selectedCategory.value;
      const matchesBrand =
        !selectedBrand.value || product.brandSlug === selectedBrand.value;
      const matchesGender =
        !selectedGender.value ||
        product.gender === selectedGender.value ||
        product.gender === "unisex";
      const matchesPrice =
        product.salePrice >= lowerPrice && product.salePrice <= upperPrice;
      const matchesSize =
        !selectedSize.value ||
        product.sizes.some(
          (size) =>
            size[sizeSystem.value] === selectedSize.value && size.stock > 0,
        );

      return (
        matchesQuery &&
        matchesCategory &&
        matchesBrand &&
        matchesGender &&
        matchesPrice &&
        matchesSize
      );
    });
  });

  const pageCount = computed(() =>
    Math.max(1, Math.ceil(filteredProducts.value.length / pageSize)),
  );
  const paginatedProducts = computed(() => {
    const start = (currentPage.value - 1) * pageSize;
    return filteredProducts.value.slice(start, start + pageSize);
  });

  async function loadProducts() {
    isLoading.value = true;
    loadError.value = "";

    try {
      const [productData, categoryData, brandData] = await Promise.all([
        getProducts(),
        getCategories(),
        getBrands(),
      ]);
      products.value = productData;
      categories.value = categoryData;
      brands.value = brandData;
    } catch (error) {
      loadError.value =
        error instanceof Error ? error.message : "Không thể tải danh sách sản phẩm.";
    } finally {
      isLoading.value = false;
    }
  }

  function applyRouteQuery(query) {
    isApplyingRouteQuery = true;
    selectedCategory.value = typeof query.category === "string" ? query.category : "";
    selectedBrand.value = typeof query.brand === "string" ? query.brand : "";
    selectedGender.value = typeof query.gender === "string" ? query.gender : "";
    searchQuery.value = typeof query.q === "string" ? query.q : "";
    const requestedPage = Number(query.page);
    currentPage.value =
      Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    isApplyingRouteQuery = false;
  }

  function syncQueryToRoute() {
    if (isApplyingRouteQuery) return;

    const query = {};
    if (selectedCategory.value) query.category = selectedCategory.value;
    if (selectedBrand.value) query.brand = selectedBrand.value;
    if (selectedGender.value) query.gender = selectedGender.value;
    if (searchQuery.value.trim()) query.q = searchQuery.value.trim();
    if (currentPage.value > 1) query.page = String(currentPage.value);

    if (JSON.stringify(query) !== JSON.stringify(route.query)) {
      router.replace({ query });
    }
  }

  function resetFilters() {
    selectedCategory.value = "";
    selectedBrand.value = "";
    selectedGender.value = "";
    searchQuery.value = "";
    minPrice.value = "";
    maxPrice.value = "";
    selectedSize.value = "";
    currentPage.value = 1;
  }

  function setSizeSystem(system) {
    sizeSystem.value = system;
    selectedSize.value = "";
  }

  watch(
    () => route.query,
    (query) => applyRouteQuery(query),
    { immediate: true, flush: "sync" },
  );
  watch(
    [selectedCategory, selectedBrand, selectedGender, searchQuery, currentPage],
    () => {
      if (!isApplyingRouteQuery) syncQueryToRoute();
    },
    { flush: "sync" },
  );
  watch(
    [selectedCategory, selectedBrand, selectedGender, searchQuery, minPrice, maxPrice, selectedSize],
    () => {
      if (!isApplyingRouteQuery) currentPage.value = 1;
    },
    { flush: "sync" },
  );
  watch([filteredProducts, pageCount], () => {
    if (currentPage.value > pageCount.value) {
      currentPage.value = pageCount.value;
    }
  });

  onMounted(loadProducts);

  return {
    brands,
    categories,
    currentPage,
    filteredProducts,
    isLoading,
    loadError,
    loadProducts,
    maxPrice,
    minPrice,
    pageCount,
    paginatedProducts,
    resetFilters,
    searchQuery,
    selectedBrand,
    selectedCategory,
    selectedGender,
    selectedSize,
    setSizeSystem,
    sizeSystem,
  };
}

export function useProductDetailController() {
  const route = useRoute();
  const cartItems = getCartItems();
  const product = ref(null);
  const selectedColorIndex = ref(0);
  const selectedImageIndex = ref(0);
  const selectedSize = ref(null);
  const quantity = ref(1);
  const isLoading = ref(true);
  const loadError = ref("");
  const actionError = ref("");
  const addedToCart = ref(false);

  const selectedColor = computed(
    () => product.value?.colors?.[selectedColorIndex.value] ?? null,
  );
  const availableSizes = computed(
    () => selectedColor.value?.sizes ?? product.value?.sizes ?? [],
  );
  const selectedImages = computed(() => selectedColor.value?.images ?? []);
  const selectedImage = computed(
    () => selectedImages.value[selectedImageIndex.value] ?? "",
  );
  const maxAddableQuantity = computed(() => {
    if (!product.value || !selectedColor.value || !selectedSize.value) return 1;
    const inCart = cartItems.value.find(
      (item) =>
        item.productId === product.value.id &&
        item.colorCode === selectedColor.value.colorCode &&
        item.size.us === selectedSize.value.us &&
        item.size.eu === selectedSize.value.eu,
    );
    return Math.max(0, selectedSize.value.stock - (inCart?.quantity ?? 0));
  });

  async function loadProduct(id) {
    isLoading.value = true;
    loadError.value = "";
    product.value = null;
    selectedColorIndex.value = 0;
    selectedImageIndex.value = 0;
    selectedSize.value = null;
    quantity.value = 1;

    try {
      product.value = await getProductById(id);
      if (!product.value) {
        loadError.value = "Không tìm thấy sản phẩm.";
      } else {
        const firstAvailable = availableSizes.value.find((s) => s.stock > 0);
        if (firstAvailable) selectedSize.value = firstAvailable;
      }
    } catch (error) {
      loadError.value =
        error instanceof Error ? error.message : "Không thể tải sản phẩm.";
    } finally {
      isLoading.value = false;
    }
  }

  function selectColor(index) {
    selectedColorIndex.value = index;
    selectedImageIndex.value = 0;
    actionError.value = "";
    addedToCart.value = false;

    const currentUs = selectedSize.value?.us;
    const matchedSize = availableSizes.value.find(
      (s) => s.us === currentUs && s.stock > 0,
    );
    selectedSize.value =
      matchedSize ?? availableSizes.value.find((s) => s.stock > 0) ?? null;
    quantity.value = 1;
  }

  function addProductToCart() {
    actionError.value = "";
    addedToCart.value = false;

    if (!product.value || !selectedColor.value || !selectedSize.value) {
      actionError.value = "Vui lòng chọn màu sắc và kích cỡ còn hàng.";
      return;
    }

    try {
      addToCart(product.value, selectedColor.value, selectedSize.value, quantity.value);
      addedToCart.value = true;
      quantity.value = 1;
    } catch (error) {
      actionError.value =
        error instanceof Error ? error.message : "Không thể thêm sản phẩm vào giỏ.";
    }
  }

  watch(
    () => route.params.id,
    (id) => loadProduct(id),
    { immediate: true },
  );
  watch(selectedSize, () => {
    quantity.value = 1;
    actionError.value = "";
    addedToCart.value = false;
  });
  watch(quantity, (value) => {
    if (!Number.isInteger(value) || value < 1) {
      quantity.value = 1;
    } else if (selectedSize.value && value > selectedSize.value.stock) {
      quantity.value = Math.max(1, selectedSize.value.stock);
    }
  });

  return {
    actionError,
    addProductToCart,
    addedToCart,
    availableSizes,
    isLoading,
    loadError,
    maxAddableQuantity,
    product,
    quantity,
    selectColor,
    selectedColor,
    selectedColorIndex,
    selectedImage,
    selectedImageIndex,
    selectedSize,
  };
}
