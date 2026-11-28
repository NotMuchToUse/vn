<script setup>
import { ref } from "vue";
import { ArrowUpRight } from "@lucide/vue";
import { RouterLink } from "vue-router";

defineProps({
  banners: {
    type: Array,
    default: () => [],
  },
});

const unavailableImages = ref([]);
</script>

<template>
  <section v-if="banners.length" class="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
    <div class="mb-6 flex items-end justify-between">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Ưu đãi theo mùa</p>
        <h2 class="mt-2 text-2xl font-black uppercase tracking-tight text-slate-900 sm:text-3xl">Chiến dịch nổi bật</h2>
      </div>
      <RouterLink to="/products" class="hidden items-center gap-1 text-xs font-bold uppercase tracking-wide text-slate-700 sm:flex">
        Tất cả ưu đãi <ArrowUpRight class="size-4" />
      </RouterLink>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <RouterLink
        v-for="(banner, index) in banners"
        :key="banner.id"
        :to="banner.link"
        class="group relative min-h-[240px] overflow-hidden bg-slate-200 sm:min-h-[300px]"
      >
        <img
          v-if="!unavailableImages.includes(banner.id)"
          :src="banner.image"
          :alt="banner.title"
          class="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
          @error="unavailableImages.push(banner.id)"
        />
        <div v-else class="absolute inset-0 bg-gradient-to-br from-slate-300 to-slate-500" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        <div class="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white sm:p-6">
          <h3 class="max-w-xs text-xl font-black uppercase leading-tight sm:text-2xl">{{ banner.title }}</h3>
          <span class="flex size-10 shrink-0 items-center justify-center rounded-full store-accent-bg text-black transition group-hover:translate-x-1">
            <ArrowUpRight class="size-5" />
          </span>
        </div>
        <span class="absolute left-5 top-5 text-xs font-black tracking-[0.2em] text-white/80">0{{ index + 1 }}</span>
      </RouterLink>
    </div>
  </section>
</template>
