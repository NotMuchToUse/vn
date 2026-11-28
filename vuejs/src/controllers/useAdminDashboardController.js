import { computed, onMounted, ref } from "vue";
import { getAdminResource } from "@/models/AdminModel.js";
import { getProducts } from "@/models/ProductModel.js";

export function useAdminDashboardController() {
  const products = ref([]);
  const orders = ref([]);
  const users = ref([]);
  const categories = ref([]);
  const brands = ref([]);
  const isLoading = ref(true);
  const errorMessage = ref("");

  const totalStock = computed(() =>
    products.value.reduce((sum, product) => sum + product.totalStock, 0),
  );
  const lowStockProducts = computed(() =>
    products.value.filter((product) => product.totalStock > 0 && product.totalStock <= 5),
  );
  const orderValue = computed(() =>
    orders.value
      .filter((order) => order.status !== "cancelled")
      .reduce((sum, order) => sum + Number(order.total || 0), 0),
  );
  const recentOrders = computed(() =>
    [...orders.value]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6),
  );
  const weeklyOrderTrend = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const dayOrders = orders.value.filter((order) => {
        const orderDate = new Date(order.createdAt);
        return (
          !Number.isNaN(orderDate.getTime()) &&
          orderDate.getFullYear() === date.getFullYear() &&
          orderDate.getMonth() === date.getMonth() &&
          orderDate.getDate() === date.getDate()
        );
      });
      return {
        date,
        label: date.toLocaleDateString("vi-VN", { weekday: "short" }),
        count: dayOrders.length,
      };
    });
  });
  const maxDailyOrders = computed(() =>
    Math.max(1, ...weeklyOrderTrend.value.map((day) => day.count)),
  );

  async function loadDashboard() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const [productData, orderData, userData, categoryData, brandData] =
        await Promise.all([
          getProducts(),
          getAdminResource("orders"),
          getAdminResource("users"),
          getAdminResource("categories"),
          getAdminResource("brands"),
        ]);
      products.value = productData;
      orders.value = orderData;
      users.value = userData;
      categories.value = categoryData;
      brands.value = brandData;
    } catch (error) {
      errorMessage.value =
        error instanceof Error ? error.message : "Không thể tải dữ liệu tổng quan.";
    } finally {
      isLoading.value = false;
    }
  }

  onMounted(loadDashboard);

  return {
    brands,
    categories,
    errorMessage,
    isLoading,
    loadDashboard,
    lowStockProducts,
    maxDailyOrders,
    orderValue,
    orders,
    products,
    recentOrders,
    totalStock,
    users,
    weeklyOrderTrend,
  };
}
