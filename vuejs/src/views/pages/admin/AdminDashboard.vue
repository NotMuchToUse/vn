<script setup>
import { Boxes, ChartNoAxesCombined, ClipboardList, Layers3, UsersRound } from "@lucide/vue";
import { RouterLink } from "vue-router";
import { useAdminDashboardController } from "@/controllers/useAdminDashboardController.js";
import Button from "@/views/components/ui/button/Button.vue";

const {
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
} = useAdminDashboardController();

const formatPrice = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";
</script>

<template>
  <section class="space-y-7">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Tổng quan cửa hàng</p>
        <h1 class="mt-2 text-3xl font-black tracking-tight text-slate-900">Dashboard</h1>
        <p class="mt-1 text-sm text-slate-500">Theo dõi nhanh hoạt động của cửa hàng.</p>
      </div>
      <Button variant="outline" :disabled="isLoading" @click="loadDashboard">
        {{ isLoading ? "Đang cập nhật..." : "Làm mới dữ liệu" }}
      </Button>
    </header>

    <div v-if="errorMessage" role="alert" class="flex items-center justify-between gap-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <span>{{ errorMessage }}</span>
      <button type="button" class="font-bold underline" @click="loadDashboard">Thử lại</button>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <article class="admin-stat-card">
        <span class="admin-stat-icon bg-lime-100 text-lime-800"><Boxes class="size-5" /></span>
        <p class="admin-stat-label">Sản phẩm</p>
        <p class="admin-stat-value">{{ isLoading ? "—" : products.length }}</p>
        <p class="admin-stat-note">{{ totalStock.toLocaleString("vi-VN") }} sản phẩm trong kho</p>
      </article>
      <article class="admin-stat-card">
        <span class="admin-stat-icon bg-blue-100 text-blue-800"><ClipboardList class="size-5" /></span>
        <p class="admin-stat-label">Đơn hàng</p>
        <p class="admin-stat-value">{{ isLoading ? "—" : orders.length }}</p>
        <p class="admin-stat-note">{{ formatPrice(orderValue) }} giá trị chưa hủy</p>
      </article>
      <article class="admin-stat-card">
        <span class="admin-stat-icon bg-violet-100 text-violet-800"><UsersRound class="size-5" /></span>
        <p class="admin-stat-label">Tài khoản</p>
        <p class="admin-stat-value">{{ isLoading ? "—" : users.length }}</p>
        <p class="admin-stat-note">Bao gồm tài khoản quản trị</p>
      </article>
      <article class="admin-stat-card">
        <span class="admin-stat-icon bg-amber-100 text-amber-800"><Layers3 class="size-5" /></span>
        <p class="admin-stat-label">Danh mục & thương hiệu</p>
        <p class="admin-stat-value">{{ categories.length }} / {{ brands.length }}</p>
        <p class="admin-stat-note">Danh mục sản phẩm / thương hiệu</p>
      </article>
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.8fr)]">
      <section class="border border-slate-200 bg-white">
        <div class="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 class="font-black text-slate-900">Đơn hàng gần đây</h2>
            <p class="mt-1 text-xs text-slate-500">Các đơn mới nhất được ghi nhận.</p>
          </div>
          <RouterLink to="/admin/orders" class="text-xs font-bold text-slate-700 hover:text-black">Xem tất cả</RouterLink>
        </div>
        <div v-if="isLoading" class="p-8 text-center text-sm text-slate-500">Đang tải đơn hàng...</div>
        <div v-else-if="recentOrders.length" class="divide-y divide-slate-100">
          <div v-for="order in recentOrders" :key="order.id" class="grid grid-cols-[1fr_auto] items-center gap-3 px-5 py-4 sm:grid-cols-[1fr_130px_120px]">
            <div class="min-w-0">
              <p class="truncate text-sm font-bold text-slate-900">Đơn #{{ order.id }}</p>
              <p class="mt-1 truncate text-xs text-slate-500">{{ order.items?.length ?? 0 }} mặt hàng · {{ formatDate(order.createdAt) }}</p>
            </div>
            <span class="hidden text-sm font-semibold text-slate-700 sm:block">{{ formatPrice(order.total) }}</span>
            <span class="justify-self-end rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">{{ order.status || "Chưa rõ" }}</span>
          </div>
        </div>
        <p v-else class="p-8 text-center text-sm text-slate-500">Chưa có đơn hàng.</p>
      </section>

      <section class="space-y-6">
        <article class="border border-slate-200 bg-white p-5">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h2 class="font-black text-slate-900">Đơn hàng 7 ngày gần nhất</h2>
              <p class="mt-1 text-xs text-slate-500">Số đơn theo ngày được ghi nhận trong hệ thống.</p>
            </div>
          </div>
          <div class="mt-6 grid h-32 grid-cols-7 items-end gap-2" role="img" aria-label="Biểu đồ số đơn hàng theo từng ngày trong 7 ngày gần nhất">
            <div v-for="day in weeklyOrderTrend" :key="day.date.toISOString()" class="flex h-full flex-col items-center justify-end gap-2">
              <span class="text-[10px] font-bold text-slate-600">{{ day.count }}</span>
              <div class="flex h-20 w-full items-end rounded-t-sm bg-slate-100">
                <div class="w-full rounded-t-sm store-primary-bg transition-all" :style="{ height: `${day.count ? Math.max(8, (day.count / maxDailyOrders) * 100) : 0}%` }" />
              </div>
              <span class="text-[10px] text-slate-500">{{ day.label }}</span>
            </div>
          </div>
        </article>
        <article class="border border-slate-200 bg-white p-5">
          <div class="flex items-center gap-3">
            <span class="admin-stat-icon bg-red-100 text-red-700"><ChartNoAxesCombined class="size-5" /></span>
            <div>
              <h2 class="font-black text-slate-900">Cần chú ý</h2>
              <p class="text-xs text-slate-500">Tồn kho từ 1 đến 5 sản phẩm</p>
            </div>
          </div>
          <p class="mt-5 text-3xl font-black text-slate-900">{{ lowStockProducts.length }}</p>
          <RouterLink to="/admin/products" class="mt-3 inline-flex text-xs font-bold text-slate-700 underline underline-offset-4">Kiểm tra sản phẩm</RouterLink>
        </article>
        <article class="border border-slate-200 bg-white p-5">
          <h2 class="font-black text-slate-900">Quản lý cửa hàng</h2>
          <p class="mt-1 text-xs text-slate-500">Truy cập nhanh các khu vực quản trị.</p>
          <div class="mt-4 grid grid-cols-2 gap-2">
            <RouterLink v-for="item in [{ to: '/admin/categories', label: 'Danh mục' }, { to: '/admin/brands', label: 'Thương hiệu' }, { to: '/admin/users', label: 'Tài khoản' }, { to: '/admin/settings', label: 'Cài đặt trang' }]" :key="item.to" :to="item.to" class="border border-slate-200 px-3 py-3 text-xs font-bold text-slate-700 transition hover:border-slate-900 hover:text-slate-900">{{ item.label }}</RouterLink>
          </div>
        </article>
      </section>
    </div>
  </section>
</template>

<style scoped>
.admin-stat-card {
  position: relative;
  border: 1px solid #e2e8f0;
  background: white;
  padding: 20px;
}

.admin-stat-icon {
  display: inline-flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
}

.admin-stat-label {
  margin-top: 16px;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
}

.admin-stat-value {
  margin-top: 5px;
  color: #0f172a;
  font-size: 28px;
  font-weight: 900;
  line-height: 1.1;
}

.admin-stat-note {
  margin-top: 7px;
  color: #64748b;
  font-size: 11px;
}
</style>
