<script setup>
import { computed, onMounted } from "vue";
import { RouterView, useRoute } from "vue-router";
import AppFooter from "@/views/components/layout/AppFooter.vue";
import AppHeader from "@/views/components/layout/AppHeader.vue";
import { useCatalogNavigationController } from "@/controllers/useCatalogNavigationController.js";
import { useStorefrontSettingsController } from "@/controllers/useStorefrontSettingsController.js";

const { loadError, loadSettings, settings } = useStorefrontSettingsController();
const route = useRoute();
const isAdminRoute = computed(() => route.path.startsWith("/admin"));
const { loadCatalogOptions, loadError: catalogLoadError } =
  useCatalogNavigationController();

onMounted(() => {
  loadSettings().catch(() => undefined);
  loadCatalogOptions().catch(() => undefined);
});
</script>

<template>
  <div
    :class="[
      'bg-white text-slate-900',
      isAdminRoute ? 'min-h-screen' : 'flex min-h-screen flex-col',
    ]"
    :style="{
      '--store-primary': settings.primaryColor,
      '--store-accent': settings.accentColor,
    }"
  >
    <AppHeader v-if="!isAdminRoute" />
    <div v-if="!isAdminRoute && (loadError || catalogLoadError)" role="alert" class="border-b border-red-200 bg-red-50 px-4 py-2 text-center text-xs text-red-700">
      Không tải được dữ liệu cửa hàng: {{ loadError || catalogLoadError }}
    </div>
    <main :class="isAdminRoute ? 'min-h-screen' : 'flex-1'">
      <RouterView />
    </main>
    <AppFooter v-if="!isAdminRoute" />
  </div>
</template>
