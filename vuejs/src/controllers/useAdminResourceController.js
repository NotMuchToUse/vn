import { computed, onMounted, ref, watch } from "vue";
import { getCurrentUser } from "@/models/AuthModel.js";
import {
  createAdminResource,
  deleteAdminResource,
  getAdminResource,
  updateAdminResource,
} from "@/models/AdminModel.js";
import { adjustProductStockForOrder, getProducts } from "@/models/ProductModel.js";

const EMPTY_RESOURCE = {
  categories: { name: "", slug: "", image: "" },
  brands: { name: "", slug: "", logo: "" },
  users: { name: "", email: "", password: "" },
  orders: { status: "pending" },
};

const resourceTitles = {
  categories: "Danh mục",
  brands: "Thương hiệu",
  users: "Tài khoản",
  orders: "Đơn hàng",
};

export function useAdminResourceController(resource) {
  const records = ref([]);
  const products = ref([]);
  const searchQuery = ref("");
  const selectedFilter = ref("");
  const currentPage = ref(1);
  const pageSize = ref(10);
  const isLoading = ref(true);
  const isSaving = ref(false);
  const errorMessage = ref("");
  const editorOpen = ref(false);
  const editingId = ref(null);
  const recordBeingEdited = ref(null);
  const form = ref({ ...EMPTY_RESOURCE[resource] });

  const title = computed(() => resourceTitles[resource] ?? "Dữ liệu");
  const availableFilters = computed(() => {
    if (resource === "orders") {
      return [
        { value: "pending", label: "Chờ xử lý" },
        { value: "processing", label: "Đang xử lý" },
        { value: "shipped", label: "Đang giao" },
        { value: "completed", label: "Hoàn tất" },
        { value: "cancelled", label: "Đã hủy" },
      ];
    }
    if (resource === "users") {
      return [
        { value: "user", label: "Khách hàng" },
        { value: "admin", label: "Quản trị viên" },
      ];
    }
    return [];
  });
  const filteredRecords = computed(() => {
    const query = searchQuery.value.trim().toLocaleLowerCase("vi");
    return records.value.filter((record) => {
      const matchesSearch =
        !query ||
        JSON.stringify(record).toLocaleLowerCase("vi").includes(query);
      const matchesFilter =
        !selectedFilter.value ||
        (resource === "orders"
          ? record.status === selectedFilter.value
          : record.role === selectedFilter.value);
      return matchesSearch && matchesFilter;
    });
  });
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(filteredRecords.value.length / pageSize.value)),
  );
  const paginatedRecords = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value;
    return filteredRecords.value.slice(start, start + pageSize.value);
  });

  watch([searchQuery, selectedFilter], () => {
    currentPage.value = 1;
  });
  watch(pageCount, (count) => {
    if (currentPage.value > count) currentPage.value = count;
  });

  async function loadRecords() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const [data, productData] = await Promise.all([
        getAdminResource(resource),
        resource === "categories" || resource === "brands"
          ? getProducts()
          : Promise.resolve([]),
      ]);
      records.value = data;
      products.value = productData;
    } catch (error) {
      errorMessage.value =
        error instanceof Error ? error.message : `Không thể tải ${title.value.toLocaleLowerCase("vi")}.`;
    } finally {
      isLoading.value = false;
    }
  }

  function openCreateForm() {
    editingId.value = null;
    recordBeingEdited.value = null;
    form.value = { ...EMPTY_RESOURCE[resource] };
    editorOpen.value = true;
  }

  function openEditForm(record) {
    editingId.value = record.id;
    recordBeingEdited.value = record;
    form.value = {
      ...EMPTY_RESOURCE[resource],
      name: record.name ?? "",
      email: record.email ?? "",
      slug: record.slug ?? "",
      image: record.image ?? "",
      logo: record.logo ?? "",
      status: record.status ?? "pending",
    };
    editorOpen.value = true;
  }

  async function saveRecord() {
    errorMessage.value = "";
    isSaving.value = true;
    try {
      const payload =
        resource === "orders"
          ? { status: form.value.status }
          : { ...form.value };

      if (
        editingId.value !== null &&
        ["categories", "brands"].includes(resource)
      ) {
        const existing = records.value.find(
          (record) => String(record.id) === String(editingId.value),
        );
        if (
          existing &&
          existing.slug !== payload.slug &&
          recordIsInUse(existing)
        ) {
          throw new Error(
            "Không thể đổi slug khi danh mục hoặc thương hiệu đang được sản phẩm sử dụng.",
          );
        }
      }

      if (resource === "orders" && recordBeingEdited.value) {
        const prevStatus = recordBeingEdited.value.status;
        const nextStatus = payload.status;
        if (prevStatus !== "cancelled" && nextStatus === "cancelled") {
          await adjustProductStockForOrder(recordBeingEdited.value.items ?? [], 1);
        } else if (prevStatus === "cancelled" && nextStatus !== "cancelled") {
          await adjustProductStockForOrder(recordBeingEdited.value.items ?? [], -1);
        }
      }

      if (resource === "users" && editingId.value !== null) {
        delete payload.password;
      }
      if (editingId.value === null) {
        await createAdminResource(resource, payload);
      } else {
        await updateAdminResource(resource, editingId.value, payload);
      }
      editorOpen.value = false;
      await loadRecords();
      return true;
    } catch (error) {
      errorMessage.value =
        error instanceof Error ? error.message : `Không thể lưu ${title.value.toLocaleLowerCase("vi")}.`;
      return false;
    } finally {
      isSaving.value = false;
    }
  }

  function recordIsInUse(record) {
    if (resource === "categories") {
      return products.value.some((product) => product.categorySlug === record.slug);
    }
    if (resource === "brands") {
      return products.value.some((product) => product.brandSlug === record.slug);
    }
    return false;
  }

  async function removeRecord(record) {
    if (recordIsInUse(record)) {
      errorMessage.value = `Không thể xóa vì "${record.name}" đang được sản phẩm sử dụng.`;
      return false;
    }
    if (
      resource === "users" &&
      String(record.id) === String(getCurrentUser().value?.id)
    ) {
      errorMessage.value = "Không thể xóa tài khoản quản trị hoặc tài khoản đang đăng nhập.";
      return false;
    }
    if (resource === "orders" && !window.confirm(`Xóa đơn hàng #${record.id}?`)) {
      return false;
    }
    if (
      resource !== "orders" &&
      !window.confirm(`Xóa ${title.value.toLocaleLowerCase("vi")} "${record.name ?? record.email}"?`)
    ) {
      return false;
    }
    errorMessage.value = "";
    try {
      await deleteAdminResource(resource, record.id);
      await loadRecords();
      return true;
    } catch (error) {
      errorMessage.value =
        error instanceof Error ? error.message : `Không thể xóa ${title.value.toLocaleLowerCase("vi")}.`;
      return false;
    }
  }

  onMounted(loadRecords);

  return {
    availableFilters,
    currentPage,
    editorOpen,
    editingId,
    errorMessage,
    filteredRecords,
    recordBeingEdited,
    form,
    isLoading,
    isSaving,
    loadRecords,
    openCreateForm,
    openEditForm,
    pageCount,
    pageSize,
    paginatedRecords,
    recordIsInUse,
    removeRecord,
    saveRecord,
    searchQuery,
    selectedFilter,
    title,
  };
}
