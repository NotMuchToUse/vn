import { computed, onMounted, ref, toRaw, watch } from "vue";
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "@/models/ProductModel.js";
import { getBrands, getCategories } from "@/models/CategoryModel.js";

const EMPTY_PRODUCT = {
  sku: "",
  name: "",
  brandSlug: "",
  brandName: "",
  categorySlug: "",
  gender: "unisex",
  originalPrice: 0,
  salePrice: 0,
  rating: 0,
  reviewsCount: 0,
  description: "",
  isFeatured: false,
  isNew: false,
  isBestSeller: false,
  colors: [],
  sizes: [],
};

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
  const productForm = ref({ ...EMPTY_PRODUCT });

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
    productForm.value = structuredClone(EMPTY_PRODUCT);
    editorOpen.value = true;
  }

  function openEditForm(product) {
    editingProductId.value = product.id;
    productForm.value = structuredClone(toRaw(product));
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
      colorCode: "#000000",
      images: [""],
    });
  }

  function removeColor(index) {
    productForm.value.colors.splice(index, 1);
  }

  function addSize() {
    productForm.value.sizes.push({
      us: "",
      eu: "",
      cm: "",
      stock: 0,
    });
  }

  function removeSize(index) {
    productForm.value.sizes.splice(index, 1);
  }

  async function saveProduct() {
    errorMessage.value = "";
    isSaving.value = true;
    try {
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
        colors: productForm.value.colors.map((color) => ({
          ...color,
          images: color.images.filter(Boolean),
        })),
        sizes: productForm.value.sizes.map((size) => ({
          ...size,
          stock: Number(size.stock),
        })),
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
    addSize,
    brands,
    categories,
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
    removeProduct,
    removeSize,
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
