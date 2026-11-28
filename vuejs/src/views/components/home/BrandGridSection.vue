<script setup>
import { ref } from "vue";
import { RouterLink } from "vue-router";

defineProps({
  brands: {
    type: Array,
    default: () => [],
  },
});

const unavailableLogos = ref([]);
</script>

<template>
  <section class="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
    <div class="mb-7 flex items-end justify-between">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Chính hãng mỗi ngày</p>
        <h2 class="mt-2 text-2xl font-black uppercase tracking-tight text-slate-900 sm:text-3xl">Thương hiệu</h2>
      </div>
      <RouterLink to="/products" class="text-xs font-bold uppercase tracking-wide text-slate-600 hover:text-black">
        Khám phá sản phẩm
      </RouterLink>
    </div>
    <div class="grid grid-cols-2 border-l border-t border-slate-200 sm:grid-cols-3 lg:grid-cols-5">
      <RouterLink
        v-for="brand in brands"
        :key="brand.slug"
        :to="`/products?brand=${brand.slug}`"
        class="flex min-h-[110px] items-center justify-center border-b border-r border-slate-200 p-5 transition hover:bg-gray-50 sm:min-h-[130px]"
      >
        <img
          v-if="brand.logo && !unavailableLogos.includes(brand.slug)"
          :src="brand.logo"
          :alt="brand.name"
          class="max-h-9 max-w-32 object-contain grayscale transition hover:grayscale-0"
          loading="lazy"
          @error="unavailableLogos.push(brand.slug)"
        />
        <span v-else class="text-center text-base font-black uppercase tracking-tight text-slate-700">{{ brand.name }}</span>
      </RouterLink>
    </div>
  </section>
</template>
