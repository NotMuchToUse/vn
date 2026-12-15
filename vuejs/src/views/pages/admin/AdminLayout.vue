<script setup>
import {
  Boxes,
  Layers3,
  LayoutDashboard,
  Menu,
  Settings2,
  ShoppingBag,
  Store,
  Tags,
  UsersRound,
  X,
} from "@lucide/vue";
import { computed, ref, watch } from "vue";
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
const mobileNavOpen = ref(false);

const activePageLabel = computed(
  () => navigation.find((item) => item.to === route.path)?.label ?? "Quản trị",
);
const currentYear = new Date().getFullYear();

watch(
  () => route.path,
  () => {
    mobileNavOpen.value = false;
  },
);
</script>

<template>
  <div class="grid min-h-screen w-full md:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)]">
    <aside class="hidden store-primary-bg px-4 py-6 text-white md:sticky md:top-0 md:block md:h-screen md:self-start md:overflow-y-auto xl:px-5">
      <div class="mb-7 px-3">
        <p class="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">{{ settings.storeName }}</p>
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

    <div v-if="mobileNavOpen" class="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label="Menu quản trị">
      <div class="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]" @click="mobileNavOpen = false" />
      <aside class="relative z-10 flex h-full w-72 max-w-[82vw] flex-col store-primary-bg px-4 py-5 text-white shadow-2xl">
        <div class="mb-6 flex items-start justify-between gap-3 border-b border-white/10 px-2 pb-4">
          <div class="min-w-0">
            <p class="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">{{ settings.storeName }}</p>
            <p class="mt-1 text-lg font-black uppercase tracking-wide">Quản trị</p>
          </div>
          <button
            type="button"
            class="flex size-9 shrink-0 items-center justify-center rounded text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Đóng menu quản trị"
            @click="mobileNavOpen = false"
          >
            <X class="size-5" />
          </button>
        </div>

        <nav class="flex-1 space-y-1 overflow-y-auto">
          <RouterLink
            v-for="item in navigation"
            :key="item.to"
            :to="item.to"
            class="admin-nav-link"
            :exact-active-class="item.exact ? 'admin-nav-exact-active' : undefined"
            @click="mobileNavOpen = false"
          >
            <component :is="item.icon" class="size-4 shrink-0" />
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>
      </aside>
    </div>

    <div class="flex min-w-0 flex-col">
      <header class="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-9">
        <div class="flex min-w-0 items-center gap-3">
          <button
            type="button"
            class="inline-flex size-10 shrink-0 items-center justify-center border border-slate-200 text-slate-800 hover:bg-slate-50 md:hidden"
            aria-label="Mở menu quản trị"
            @click="mobileNavOpen = true"
          >
            <Menu class="size-5" />
          </button>
          <div class="min-w-0">
            <p class="truncate text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Khu vực quản trị</p>
            <p class="mt-0.5 truncate text-sm font-bold text-slate-900">{{ activePageLabel }}</p>
          </div>
        </div>
        <RouterLink to="/" class="inline-flex shrink-0 items-center gap-2 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-400 hover:text-slate-950">
          <Store class="size-4" />
          <span class="hidden sm:inline">Xem cửa hàng</span>
          <span class="sm:hidden">Cửa hàng</span>
        </RouterLink>
      </header>

      <div class="min-w-0 flex-1 bg-gray-50 px-4 py-6 sm:px-6 sm:py-7 lg:px-10">
        <div class="mx-auto w-full max-w-[1440px]">
          <RouterView />
        </div>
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
