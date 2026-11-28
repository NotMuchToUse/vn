<script setup>
import { ref } from "vue";
import { ArrowRight } from "@lucide/vue";
import { RouterLink } from "vue-router";
import { useStorefrontSettingsController } from "@/controllers/useStorefrontSettingsController.js";

defineProps({
  banner: {
    type: Object,
    default: null,
  },
});

const imageUnavailable = ref(false);
const { settings } = useStorefrontSettingsController();
</script>

<template>
  <section v-if="banner && (banner.title || banner.image)" class="relative isolate overflow-hidden store-primary-bg">
    <img
      v-if="!imageUnavailable"
      :src="banner.image"
      :alt="banner.title"
      class="absolute inset-0 -z-20 size-full object-cover"
      loading="lazy"
      @error="imageUnavailable = true"
    />
    <div class="absolute inset-0 -z-10" :style="{ background: `linear-gradient(to right, color-mix(in srgb, ${settings.primaryColor} 95%, transparent), color-mix(in srgb, ${settings.primaryColor} 75%, transparent), color-mix(in srgb, ${settings.primaryColor} 20%, transparent))` }" />
    <div class="mx-auto flex min-h-[360px] max-w-[1440px] items-center px-5 py-16 sm:px-10 lg:min-h-[420px] lg:px-20">
      <div class="max-w-2xl text-white">
        <p class="store-accent-text text-xs font-black uppercase tracking-[0.25em]">Sự kiện mua sắm</p>
        <h2 class="mt-4 text-3xl font-black uppercase leading-tight sm:text-5xl">{{ banner.title }}</h2>
        <p class="mt-4 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">{{ banner.subtitle }}</p>
        <RouterLink :to="banner.link" class="mt-7 inline-flex h-12 items-center gap-3 store-accent-bg px-6 text-xs font-black uppercase tracking-wide text-black transition store-accent-hover">
          {{ banner.ctaText }}
          <ArrowRight class="size-4" />
        </RouterLink>
      </div>
    </div>
  </section>
</template>
