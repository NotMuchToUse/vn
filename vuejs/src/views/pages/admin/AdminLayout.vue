<script setup>
import {
  Boxes,
  Layers3,
  LayoutDashboard,
  Settings2,
  ShoppingBag,
  Store,
  Tags,
  UsersRound,
} from "@lucide/vue";
import { computed } from "vue";
import { RouterLink, RouterView, useRoute } from "vue-router";
import { useStorefrontSettingsController } from "@/controllers/useStorefrontSettingsController.js";

const navigation = [
  { to: "/admin/dashboard", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "Sản phẩm", icon: Boxes },
  { to: "/admin/categories", label: "Danh mục", icon: Layers3 },
  { to: "/admin/brands", label: "Thương hiệu", icon: Tags },
  { to: "/admin/orders", label: "Đơn hàng", icon: ShoppingBag },
  { to: "/admin/users", label: "Tài khoản", icon: UsersRound },
  { to: "/admin/settings", label: "Cài đặt trang", icon: Settings2 },
];
const route = useRoute();
const { settings } = useStorefrontSettingsController();
const activePageLabel = computed(
  () => navigation.find((item) => item.to === route.path)?.label ?? "Quản trị",
);
const currentYear = new Date().getFullYear();
</script>

<template>
  <div class="mx-auto grid min-h-screen w-full max-w-[1600px] md:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)]">
    <aside class="store-primary-bg px-3 py-6 text-white md:sticky md:top-0 md:h-screen md:self-start md:overflow-y-auto md:px-4 xl:px-5">
      <div class="mb-7 px-3">
        <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">{{ settings.storeName }}</p>
        <h1 class="mt-1 text-lg font-black uppercase tracking-wide">Quản trị</h1>
      </div>
      <nav class="space-y-1">
        <RouterLink
          v-for="item in navigation"
          :key="item.to"
          :to="item.to"
          class="admin-nav-link"
          :exact-active-class="item.exact ? 'admin-nav-exact-active' : undefined"
        >
          <component :is="item.icon" class="size-4 shrink-0" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>
    </aside>
    <div class="flex min-w-0 flex-col">
      <header class="flex min-h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-9">
        <div>
          <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Khu vực quản trị</p>
          <p class="mt-0.5 text-sm font-bold text-slate-900">{{ activePageLabel }}</p>
        </div>
        <RouterLink to="/" class="inline-flex items-center gap-2 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-400 hover:text-slate-950">
          <Store class="size-4" />
          <span class="hidden sm:inline">Xem cửa hàng</span>
          <span class="sm:hidden">Cửa hàng</span>
        </RouterLink>
      </header>
      <div class="min-w-0 flex-1 bg-gray-50 px-4 py-7 sm:px-6 lg:px-9">
        <RouterView />
      </div>
      <footer class="border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-9">
        © {{ currentYear }} {{ settings.storeName }} · Khu vực quản trị
      </footer>
    </div>
  </div>
</template>

<style scoped>
.admin-nav-link {
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 3px;
  padding: 11px 12px;
  color: #cbd5e1;
  font-size: 13px;
  font-weight: 700;
  transition: background-color 150ms ease, color 150ms ease;
}

.admin-nav-link:hover,
.admin-nav-link.router-link-active {
  background: #1e293b;
  color: var(--store-accent, #ccff00);
}

.admin-nav-link.admin-nav-exact-active.router-link-active {
  background: #1e293b;
  color: var(--store-accent, #ccff00);
}
</style>
