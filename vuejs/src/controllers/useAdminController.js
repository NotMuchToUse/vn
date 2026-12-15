import { computed, onMounted, ref, toRaw, watch } from "vue";
import {
  aggregateSizesFromColors,
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "@/models/ProductModel.js";
import { getBrands, getCategories } from "@/models/CategoryModel.js";

const DEFAULT_SIZE_TEMPLATE = [
  { us: "US 7", eu: "40", cm: "25.0", stock: 5 },
  { us: "US 8", eu: "41", cm: "26.0", stock: 8 },
  { us: "US 9", eu: "42.5", cm: "27.0", stock: 6 },
  { us: "US 10", eu: "44", cm: "28.0", stock: 4 },
];

const EMPTY_PRODUCT = {
  sku: "",
  name: "",
  brandSlug: "",
  brandName: "",
  categorySlug: "",
  gender: "unisex",
  originalPrice: 0,
  salePrice: 0,
  rating: 4.8,
  reviewsCount: 0,
  description: "",
  isFeatured: false,
  isNew: false,
  isBestSeller: false,
  colors: [],
  sizes: [],
};

const cloneData = (value) => JSON.parse(JSON.stringify(value));

export function useAdminController() {
  const products = ref([]);
  const categories = ref([]);
  const brands = ref([]);
  const searchQuery = ref("");
  const selectedCategory = ref("");
  const selectedBrand = ref("");
  const stockFilter = ref("");
  const sortBy = ref("updated");
  const currentPage = ref(1);
  const pageSize = ref(10);
  const isLoading = ref(true);
  const isSaving = ref(false);
  const errorMessage = ref("");
  const editorOpen = ref(false);
  const editingProductId = ref(null);
  const productForm = ref(cloneData(EMPTY_PRODUCT));

  const computedFormTotalStock = computed(() =>
    (productForm.value.colors ?? []).reduce(
      (sum, color) =>
        sum +
        (color.sizes ?? []).reduce(
          (cSum, s) => cSum + Math.max(0, Number(s.stock) || 0),
          0,
        ),
      0,
    ),
  );

  const filteredProducts = computed(() => {
    const query = searchQuery.value.trim().toLocaleLowerCase("vi");
    return products.value
      .filter((product) => {
        const matchesQuery =
          !query ||
          `${product.sku} ${product.name} ${product.brandName}`
            .toLocaleLowerCase("vi")
            .includes(query);
        const matchesCategory =
          !selectedCategory.value || product.categorySlug === selectedCategory.value;
        const matchesBrand =
          !selectedBrand.value || product.brandSlug === selectedBrand.value;
        const matchesStock =
          !stockFilter.value ||
          (stockFilter.value === "out"
            ? product.totalStock === 0
            : stockFilter.value === "low"
              ? product.totalStock > 0 && product.totalStock <= 5
              : product.totalStock > 5);
        return matchesQuery && matchesCategory && matchesBrand && matchesStock;
      })
      .sort((a, b) => {
        if (sortBy.value === "price-asc") return a.salePrice - b.salePrice;
        if (sortBy.value === "price-desc") return b.salePrice - a.salePrice;
        if (sortBy.value === "stock-asc") return a.totalStock - b.totalStock;
        return String(b.id).localeCompare(String(a.id), undefined, { numeric: true });
      });
  });
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(filteredProducts.value.length / pageSize.value)),
  );
  const visibleProducts = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value;
    return filteredProducts.value.slice(start, start + pageSize.value);
  });

  watch([searchQuery, selectedCategory, selectedBrand, stockFilter, sortBy], () => {
    currentPage.value = 1;
  });
  watch(pageCount, (count) => {
    if (currentPage.value > count) currentPage.value = count;
  });

  async function loadProducts() {
    isLoading.value = true;
    errorMessage.value = "";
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
      errorMessage.value =
        error instanceof Error ? error.message : "Không thể tải sản phẩm.";
    } finally {
      isLoading.value = false;
    }
  }

  function openCreateForm() {
    editingProductId.value = null;
    productForm.value = cloneData({
      ...EMPTY_PRODUCT,
      colors: [
        {
          colorName: "Đen (Black)",
          colorCode: "#111827",
          images: [""],
          sizes: cloneData(DEFAULT_SIZE_TEMPLATE),
        },
      ],
    });
    editorOpen.value = true;
  }

  function openEditForm(product) {
    editingProductId.value = product.id;
    const cloned = cloneData(toRaw(product));
    cloned.colors = (cloned.colors ?? []).map((color) => ({
      ...color,
      images: color.images?.length ? color.images : [""],
      sizes:
        color.sizes?.length > 0
          ? color.sizes
          : cloneData(cloned.sizes?.length ? cloned.sizes : DEFAULT_SIZE_TEMPLATE),
    }));
    productForm.value = cloned;
    editorOpen.value = true;
  }

  function selectBrand(brandSlug) {
    const brand = brands.value.find((item) => item.slug === brandSlug);
    productForm.value.brandSlug = brandSlug;
    productForm.value.brandName = brand?.name ?? "";
  }

  function addColor() {
    productForm.value.colors.push({
      colorName: "",
      colorCode: "#111827",
      images: [""],
      sizes: cloneData(DEFAULT_SIZE_TEMPLATE),
    });
  }

  function removeColor(index) {
    productForm.value.colors.splice(index, 1);
  }

  function addColorSize(colorIndex) {
    productForm.value.colors[colorIndex].sizes.push({
      us: "",
      eu: "",
      cm: "",
      stock: 0,
    });
  }

  function removeColorSize(colorIndex, sizeIndex) {
    productForm.value.colors[colorIndex].sizes.splice(sizeIndex, 1);
  }

  function applyStandardSizes(colorIndex) {
    productForm.value.colors[colorIndex].sizes = cloneData(DEFAULT_SIZE_TEMPLATE);
  }

  async function saveProduct() {
    errorMessage.value = "";
    if (!productForm.value.colors.length) {
      errorMessage.value = "Vui lòng thêm ít nhất 1 màu sắc và kích cỡ tồn kho.";
      return false;
    }

    isSaving.value = true;
    try {
      const normalizedColors = productForm.value.colors.map((color) => {
        const cleanSizes = (color.sizes ?? [])
          .filter((s) => s.us || s.eu)
          .map((size) => ({
            us: String(size.us || "").trim(),
            eu: String(size.eu || "").trim(),
            cm: String(size.cm || "").trim(),
            stock: Math.max(0, Number(size.stock) || 0),
          }));
        const colorStock = cleanSizes.reduce((sum, s) => sum + s.stock, 0);
        return {
          colorName: color.colorName.trim(),
          colorCode: color.colorCode || "#111827",
          images: (color.images ?? []).filter(Boolean),
          sizes: cleanSizes,
          totalStock: colorStock,
        };
      });

      const aggregatedSizes = aggregateSizesFromColors(normalizedColors, []);
      const totalStock = aggregatedSizes.reduce((sum, s) => sum + s.stock, 0);

      const payload = {
        ...productForm.value,
        originalPrice: Number(productForm.value.originalPrice),
        salePrice: Number(productForm.value.salePrice),
        discountPercent:
          productForm.value.originalPrice > 0
            ? Math.round(
                (1 -
                  Number(productForm.value.salePrice) /
                    Number(productForm.value.originalPrice)) *
                  100,
              )
            : 0,
        colors: normalizedColors,
        sizes: aggregatedSizes,
        totalStock,
      };

      if (editingProductId.value === null) {
        await createProduct(payload);
      } else {
        await updateProduct(editingProductId.value, payload);
      }
      editorOpen.value = false;
      await loadProducts();
      return true;
    } catch (error) {
      errorMessage.value =
        error instanceof Error ? error.message : "Không thể lưu sản phẩm.";
      return false;
    } finally {
      isSaving.value = false;
    }
  }

  async function removeProduct(product) {
    const confirmed = window.confirm(`Xóa sản phẩm "${product.name}"?`);
    if (!confirmed) return false;

    errorMessage.value = "";
    try {
      await deleteProduct(product.id);
      await loadProducts();
      return true;
    } catch (error) {
      errorMessage.value =
        error instanceof Error ? error.message : "Không thể xóa sản phẩm.";
      return false;
    }
  }

  onMounted(loadProducts);

  return {
    addColor,
    addColorSize,
    applyStandardSizes,
    brands,
    categories,
    computedFormTotalStock,
    currentPage,
    editorOpen,
    errorMessage,
    filteredProducts,
    isLoading,
    isSaving,
    loadProducts,
    openCreateForm,
    openEditForm,
    productForm,
    pageCount,
    pageSize,
    removeColor,
    removeColorSize,
    removeProduct,
    selectBrand,
    saveProduct,
    searchQuery,
    selectedBrand,
    selectedCategory,
    sortBy,
    stockFilter,
    visibleProducts,
  };
}
