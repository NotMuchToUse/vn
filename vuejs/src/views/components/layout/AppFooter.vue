<script setup>
import { Mail, MapPin, Phone } from "@lucide/vue";
import { RouterLink } from "vue-router";
import { useCatalogNavigationController } from "@/controllers/useCatalogNavigationController.js";
import { useStorefrontSettingsController } from "@/controllers/useStorefrontSettingsController.js";

const { settings } = useStorefrontSettingsController();
const { brands, sports } = useCatalogNavigationController();
const currentYear = new Date().getFullYear();
</script>

<template>
  <footer class="text-slate-300" :style="{ backgroundColor: settings.primaryColor }">
    <div class="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-10 lg:py-16">
      <div class="lg:col-span-2">
        <RouterLink to="/" class="text-[1.7rem] font-black tracking-[-0.09em] text-white">
          {{ settings.logoPrefix }}<span :style="{ color: settings.accentColor }">{{ settings.logoSuffix }}</span>
        </RouterLink>
        <p class="mt-4 max-w-md text-sm leading-6 text-slate-400">
          {{ settings.footerDescription }}
        </p>
        <div class="mt-5 space-y-3 text-sm text-slate-300">
          <p class="flex items-center gap-2"><Phone class="size-4" :style="{ color: settings.accentColor }" /> Hotline: {{ settings.phone || "Chưa cập nhật" }}</p>
          <p class="flex items-center gap-2"><Mail class="size-4" :style="{ color: settings.accentColor }" /> Email: {{ settings.email || "Chưa cập nhật" }}</p>
          <p class="flex items-start gap-2"><MapPin class="mt-0.5 size-4 shrink-0" :style="{ color: settings.accentColor }" /> {{ settings.address || "Địa chỉ cửa hàng sẽ được bổ sung" }}</p>
        </div>
      </div>

      <div>
        <h2 class="footer-heading">Môn thể thao</h2>
        <RouterLink v-for="sport in sports" :key="sport.slug" :to="`/products?category=${sport.slug}`" class="footer-link">
          {{ sport.label }}
        </RouterLink>
      </div>

      <div>
        <h2 class="footer-heading">Thương hiệu</h2>
        <RouterLink v-for="brand in brands" :key="brand.slug" :to="`/products?brand=${brand.slug}`" class="footer-link">
          {{ brand.label }}
        </RouterLink>
      </div>

      <div>
        <h2 class="footer-heading">Hỗ trợ khách hàng</h2>
        <RouterLink to="/" class="footer-link">Trang chủ</RouterLink>
        <RouterLink to="/products?gender=men" class="footer-link">Giày nam</RouterLink>
        <RouterLink to="/products?gender=women" class="footer-link">Giày nữ</RouterLink>
        <RouterLink to="/policies" class="footer-link">Chính sách</RouterLink>
        <RouterLink to="/contact" class="footer-link">Liên hệ</RouterLink>
        <RouterLink to="/cart" class="footer-link">Giỏ hàng</RouterLink>
      </div>
    </div>
    <div class="border-t border-slate-700">
      <div class="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
        <span>© {{ currentYear }} {{ settings.storeName }}. All rights reserved.</span>
        <RouterLink to="/policies" class="transition hover:text-white">Điều khoản và chính sách bảo mật</RouterLink>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-heading {
  margin-bottom: 15px;
  color: white;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.footer-link {
  display: block;
  width: fit-content;
  margin-top: 11px;
  color: #94a3b8;
  font-size: 13px;
  transition: color 150ms ease;
}

.footer-link:hover {
  color: var(--store-accent, #ccff00);
}
</style>
