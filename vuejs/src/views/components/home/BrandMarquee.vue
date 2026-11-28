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

function markLogoUnavailable(slug) {
  if (!unavailableLogos.value.includes(slug)) {
    unavailableLogos.value = [...unavailableLogos.value, slug];
  }
}
</script>

<template>
  <section aria-label="Thương hiệu nổi bật" class="overflow-hidden border-b border-slate-100 bg-white py-7">
    <div class="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <p class="mb-5 text-center text-[10px] font-black uppercase tracking-[0.28em] text-slate-400">
        Thương hiệu thể thao hàng đầu
      </p>
    </div>
    <div class="brand-marquee">
      <div v-for="copy in 2" :key="copy" class="brand-marquee-track" :aria-hidden="copy === 2">
        <RouterLink
          v-for="brand in brands"
          :key="`${copy}-${brand.slug}`"
          :to="`/products?brand=${brand.slug}`"
          class="brand-marquee-item"
          :aria-label="`Xem sản phẩm ${brand.name}`"
        >
          <img
            v-if="brand.logo && !unavailableLogos.includes(brand.slug)"
            :src="brand.logo"
            :alt="brand.name"
            class="max-h-8 max-w-28 object-contain grayscale transition hover:grayscale-0"
            loading="lazy"
            @error="markLogoUnavailable(brand.slug)"
          />
          <span v-else class="text-base font-black uppercase tracking-tight text-slate-500">
            {{ brand.name }}
          </span>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.brand-marquee {
  display: flex;
  overflow: hidden;
}

.brand-marquee-track {
  display: flex;
  min-width: max-content;
  align-items: center;
  animation: brand-marquee 34s linear infinite;
}

.brand-marquee:hover .brand-marquee-track {
  animation-play-state: paused;
}

.brand-marquee-item {
  display: flex;
  width: 150px;
  height: 40px;
  align-items: center;
  justify-content: center;
  margin-right: 22px;
}

@keyframes brand-marquee {
  to {
    transform: translateX(-100%);
  }
}
</style>
