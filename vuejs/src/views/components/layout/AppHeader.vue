<script setup>
import { computed, ref } from "vue";
import {
  ChevronDown,
  LayoutDashboard,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
} from "@lucide/vue";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from "reka-ui";
import { RouterLink } from "vue-router";
import { getCurrentUser, isAdmin, isAuthenticated } from "@/models/AuthModel.js";
import { getCartItems } from "@/models/CartModel.js";
import { useAuthController } from "@/controllers/useAuthController.js";
import { useCatalogNavigationController } from "@/controllers/useCatalogNavigationController.js";
import { useStorefrontSettingsController } from "@/controllers/useStorefrontSettingsController.js";
import UserDashboardModal from "@/views/components/layout/UserDashboardModal.vue";

const user = getCurrentUser();
const cartItems = getCartItems();
const { settings } = useStorefrontSettingsController();
const { brands, sports } = useCatalogNavigationController();
const cartCount = computed(() =>
  cartItems.value.reduce((total, item) => total + item.quantity, 0),
);
const isLoggedIn = computed(() => isAuthenticated());
const isAdminUser = computed(() => isAdmin());
const { signOut } = useAuthController();

const userDashboardOpen = ref(false);
const mobileMenuRef = ref(null);

function closeMobileMenu() {
  if (mobileMenuRef.value) {
    mobileMenuRef.value.open = false;
  }
}

function openUserDashboard() {
  closeMobileMenu();
  if (!isAdminUser.value) {
    userDashboardOpen.value = true;
  }
}
</script>

<template>
  <div class="sticky top-0 z-40">
    <div class="px-4 py-2 text-center text-xs font-semibold tracking-wide text-white" :style="{ backgroundColor: settings.primaryColor }">
      {{ settings.announcement }}
    </div>

    <header class="border-b border-slate-200 bg-white">
      <div class="mx-auto flex min-h-[76px] max-w-[1440px] flex-wrap items-center justify-between gap-x-4 px-4 py-3 sm:px-6 lg:h-[76px] lg:flex-nowrap lg:gap-2 lg:px-4 lg:py-0 xl:gap-5 xl:px-10">
        <RouterLink to="/" class="order-1 shrink-0 text-[1.65rem] font-black leading-none tracking-[-0.09em] store-primary-text lg:text-[1.4rem] xl:text-[1.65rem]" aria-label="SuperSports - Trang chủ">
          {{ settings.logoPrefix }}<span :style="{ color: settings.accentColor }">{{ settings.logoSuffix }}</span>
        </RouterLink>

        <nav aria-label="Điều hướng chính" class="order-3 hidden h-12 w-full basis-full items-center justify-center border-t border-slate-100 lg:order-2 lg:flex lg:h-full lg:w-auto lg:basis-auto lg:border-t-0">
          <ul class="flex h-full items-center gap-1 lg:gap-0 xl:gap-1">
            <li class="shrink-0">
              <RouterLink to="/" class="header-nav-link">Trang chủ</RouterLink>
            </li>
            <li class="shrink-0">
              <DropdownMenuRoot>
                <DropdownMenuTrigger as-child>
                  <button class="header-nav-trigger" type="button">
                    Môn thể thao <ChevronDown class="size-3.5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuContent align="start" :side-offset="4" class="z-50 min-w-56 border border-slate-200 bg-white p-1.5 shadow-xl">
                    <DropdownMenuItem v-for="sport in sports" :key="sport.slug" as-child class="rounded-sm outline-none focus:bg-slate-100 data-[highlighted]:bg-slate-100">
                      <RouterLink :to="`/products?category=${sport.slug}`" class="block whitespace-nowrap px-3 py-2 text-sm font-medium text-slate-700">
                        {{ sport.label }}
                      </RouterLink>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenuPortal>
              </DropdownMenuRoot>
            </li>
            <li class="shrink-0">
              <DropdownMenuRoot>
                <DropdownMenuTrigger as-child>
                  <button class="header-nav-trigger" type="button">
                    Thương hiệu <ChevronDown class="size-3.5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuContent align="start" :side-offset="4" class="z-50 grid min-w-72 grid-cols-2 gap-0.5 border border-slate-200 bg-white p-1.5 shadow-xl">
                    <DropdownMenuItem v-for="brand in brands" :key="brand.slug" as-child class="rounded-sm outline-none focus:bg-slate-100 data-[highlighted]:bg-slate-100">
                      <RouterLink :to="`/products?brand=${brand.slug}`" class="block whitespace-nowrap px-3 py-2 text-sm font-medium text-slate-700">
                        {{ brand.label }}
                      </RouterLink>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenuPortal>
              </DropdownMenuRoot>
            </li>
            <li class="shrink-0">
              <DropdownMenuRoot>
                <DropdownMenuTrigger as-child>
                  <button class="header-nav-trigger" type="button">
                    Giới tính <ChevronDown class="size-3.5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuContent align="start" :side-offset="4" class="z-50 min-w-36 border border-slate-200 bg-white p-1.5 shadow-xl">
                    <DropdownMenuItem as-child class="rounded-sm outline-none focus:bg-slate-100 data-[highlighted]:bg-slate-100">
                      <RouterLink to="/products?gender=men" class="block px-3 py-2 text-sm font-medium text-slate-700">Nam</RouterLink>
                    </DropdownMenuItem>
                    <DropdownMenuItem as-child class="rounded-sm outline-none focus:bg-slate-100 data-[highlighted]:bg-slate-100">
                      <RouterLink to="/products?gender=women" class="block px-3 py-2 text-sm font-medium text-slate-700">Nữ</RouterLink>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenuPortal>
              </DropdownMenuRoot>
            </li>
            <li class="shrink-0">
              <RouterLink to="/policies" class="header-nav-link">Chính sách</RouterLink>
            </li>
            <li class="shrink-0">
              <RouterLink to="/contact" class="header-nav-link">Liên hệ</RouterLink>
            </li>
          </ul>
        </nav>

        <div class="order-2 flex shrink-0 items-center gap-1 lg:order-3 xl:gap-2">
          <RouterLink
            to="/products"
            class="header-icon-button hidden sm:inline-flex"
            aria-label="Tìm sản phẩm"
          >
            <Search class="size-[19px]" />
          </RouterLink>
          <RouterLink to="/cart" class="header-icon-button relative" aria-label="Giỏ hàng">
            <ShoppingBag class="size-[19px]" />
            <span
              v-if="cartCount"
              class="absolute -right-0.5 -top-0.5 flex size-[18px] items-center justify-center store-accent-bg text-[10px] font-black text-black"
            >
              {{ cartCount > 99 ? "99+" : cartCount }}
            </span>
          </RouterLink>

          <DropdownMenuRoot v-if="isLoggedIn">
            <DropdownMenuTrigger as-child>
              <button class="header-account-button" type="button" aria-label="Tài khoản">
                <UserRound class="size-[17px]" />
                <span class="hidden max-w-28 truncate xl:inline">{{ user.name }}</span>
                <ChevronDown class="hidden size-3.5 xl:inline" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuPortal>
              <DropdownMenuContent align="end" class="z-50 min-w-52 rounded-md border border-slate-200 bg-white p-1.5 shadow-xl">
                <DropdownMenuItem v-if="isAdminUser" as-child class="account-menu-item font-semibold">
                  <RouterLink to="/admin/dashboard" class="flex items-center gap-2">
                    <LayoutDashboard class="size-4" /> Bảng điều khiển Admin
                  </RouterLink>
                </DropdownMenuItem>
                <DropdownMenuItem v-else class="account-menu-item font-semibold" @select="openUserDashboard">
                  Tài khoản & Đơn hàng
                </DropdownMenuItem>
                <DropdownMenuItem class="account-menu-item text-red-600" @select="signOut">
                  Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenuPortal>
          </DropdownMenuRoot>
          <div v-else class="hidden items-center gap-2 sm:flex">
            <RouterLink to="/login" class="px-2 py-2 text-xs font-bold uppercase tracking-wide text-slate-800 transition hover:text-slate-500 lg:px-1 lg:text-[10px] xl:px-2 xl:text-xs">
              Đăng nhập
            </RouterLink>
            <RouterLink to="/register" class="rounded-sm store-accent-bg px-3 py-2 text-xs font-black uppercase tracking-wide text-black transition store-accent-hover lg:px-2 lg:text-[10px] xl:px-3 xl:text-xs">
              Đăng ký
            </RouterLink>
          </div>

          <details ref="mobileMenuRef" class="relative lg:hidden">
            <summary class="header-icon-button list-none" aria-label="Mở menu">
              <Menu class="size-5" />
            </summary>
            <nav class="absolute right-0 top-12 z-50 flex max-h-[calc(100vh-7rem)] w-64 flex-col overflow-y-auto border border-slate-200 bg-white p-2 shadow-xl">
              <RouterLink to="/" class="mobile-nav-link" @click="closeMobileMenu">Trang chủ</RouterLink>
              <RouterLink v-for="sport in sports" :key="sport.slug" :to="`/products?category=${sport.slug}`" class="mobile-nav-link" @click="closeMobileMenu">
                {{ sport.label }}
              </RouterLink>
              <span class="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">Thương hiệu</span>
              <RouterLink v-for="brand in brands" :key="brand.slug" :to="`/products?brand=${brand.slug}`" class="mobile-nav-link" @click="closeMobileMenu">
                {{ brand.label }}
              </RouterLink>
              <span class="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">Giới tính</span>
              <RouterLink to="/products?gender=men" class="mobile-nav-link" @click="closeMobileMenu">Nam</RouterLink>
              <RouterLink to="/products?gender=women" class="mobile-nav-link" @click="closeMobileMenu">Nữ</RouterLink>
              <RouterLink to="/policies" class="mobile-nav-link" @click="closeMobileMenu">Chính sách</RouterLink>
              <RouterLink to="/contact" class="mobile-nav-link" @click="closeMobileMenu">Liên hệ</RouterLink>
              <template v-if="!isLoggedIn">
                <RouterLink to="/login" class="mobile-nav-link" @click="closeMobileMenu">Đăng nhập</RouterLink>
                <RouterLink to="/register" class="mobile-nav-link" @click="closeMobileMenu">Đăng ký</RouterLink>
              </template>
              <template v-else>
                <RouterLink v-if="isAdminUser" to="/admin/dashboard" class="mobile-nav-link font-bold" @click="closeMobileMenu">
                  Bảng điều khiển Admin
                </RouterLink>
                <button v-else class="mobile-nav-link text-left font-bold text-slate-900" type="button" @click="openUserDashboard">
                  Tài khoản & Đơn hàng
                </button>
                <button class="mobile-nav-link text-left text-red-600" type="button" @click="closeMobileMenu(); signOut()">Đăng xuất</button>
              </template>
            </nav>
          </details>
        </div>
      </div>
    </header>

    <UserDashboardModal v-if="isLoggedIn && !isAdminUser" v-model:open="userDashboardOpen" />
  </div>
</template>

<style scoped>
.header-nav-link,
.header-nav-trigger {
  display: inline-flex;
  height: 76px;
  align-items: center;
  gap: 5px;
  padding: 0 11px;
  color: #0f172a;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.045em;
  white-space: nowrap;
  text-transform: uppercase;
  transition: color 150ms ease;
}

.header-nav-link:hover,
.header-nav-trigger:hover {
  color: #64748b;
}

.mobile-nav-link {
  padding: 10px 12px;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
  transition: background-color 150ms ease, color 150ms ease;
}

.mobile-nav-link:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.header-icon-button {
  display: inline-flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  color: #0f172a;
  transition: background-color 150ms ease;
}

.header-icon-button:hover {
  background: #f1f5f9;
}

.header-account-button {
  display: inline-flex;
  height: 40px;
  align-items: center;
  gap: 7px;
  border-radius: 4px;
  padding: 0 9px;
  color: #0f172a;
  font-size: 12px;
  font-weight: 700;
}

.header-account-button:hover {
  background: #f1f5f9;
}

.account-menu-item {
  cursor: pointer;
  border-radius: 4px;
  padding: 9px 10px;
  font-size: 13px;
  outline: none;
}

.account-menu-item[data-highlighted] {
  background: #f1f5f9;
}

@media (max-width: 640px) {
  .header-icon-button {
    width: 36px;
    height: 36px;
  }
}

@media (min-width: 1024px) and (max-width: 1279px) {
  .header-nav-link,
  .header-nav-trigger {
    height: 76px;
    padding: 0 5px;
    font-size: 10px;
  }

  .header-icon-button {
    width: 34px;
    height: 34px;
  }
}

summary::-webkit-details-marker {
  display: none;
}
</style>
