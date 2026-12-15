<script setup>
import { computed, ref } from "vue";
import { Star } from "@lucide/vue";
import { RouterLink } from "vue-router";

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
});

const selectedColorIndex = ref(0);
const unavailableImages = ref([]);

const selectedColor = computed(
  () => props.product.colors?.[selectedColorIndex.value] ?? null,
);
const imageUrl = computed(() => selectedColor.value?.images?.[0] ?? "");
const imageKey = computed(
  () => `${props.product.id}-${selectedColorIndex.value}-${imageUrl.value}`,
);
const activeStock = computed(() => {
  if (typeof selectedColor.value?.totalStock === "number") {
    return selectedColor.value.totalStock;
  }
  return props.product.totalStock ?? 0;
});

function formatPrice(price) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);
}
</script>

<template>
  <article class="group min-w-0 overflow-hidden border border-slate-200 bg-white transition duration-200 hover:-translate-y-1 hover:shadow-lg">
    <RouterLink :to="`/products/${product.id}`" class="relative block overflow-hidden bg-gray-50">
      <img
        v-if="imageUrl && !unavailableImages.includes(imageKey)"
        :key="imageKey"
        :src="imageUrl"
        :alt="`${product.name} - ${selectedColor?.colorName ?? ''}`"
        class="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        loading="lazy"
        @error="unavailableImages.push(imageKey)"
      />
      <div v-else class="flex aspect-[4/3] items-center justify-center bg-slate-100 px-5 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
        Hình ảnh sản phẩm
      </div>
      <span v-if="product.discountPercent" class="absolute left-3 top-3 bg-[#e60000] px-2.5 py-1 text-[11px] font-black text-white">
        -{{ product.discountPercent }}%
      </span>
      <span v-if="product.isNew" class="absolute right-3 top-3 store-accent-bg px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-black">
        Mới
      </span>
    </RouterLink>

    <div class="p-4 sm:p-5">
      <div class="flex items-center justify-between gap-3">
        <span class="text-[10px] font-black uppercase tracking-[0.15em] text-slate-500">{{ product.brandName }}</span>
        <span class="flex shrink-0 items-center gap-1 text-xs font-bold text-slate-700">
          <Star class="size-3.5 fill-amber-400 text-amber-400" />
          {{ product.rating }}
        </span>
      </div>
      <RouterLink :to="`/products/${product.id}`">
        <h3 class="mt-2 min-h-11 line-clamp-2 text-sm font-bold leading-5 text-slate-900 transition group-hover:text-slate-600">
          {{ product.name }}
        </h3>
      </RouterLink>
      <div class="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span class="text-sm font-black text-[#e60000] sm:text-base">{{ formatPrice(product.salePrice) }}</span>
        <span v-if="product.originalPrice > product.salePrice" class="text-xs text-slate-400 line-through">
          {{ formatPrice(product.originalPrice) }}
        </span>
      </div>
      <div class="mt-4 flex min-h-6 items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div class="flex items-center gap-1.5">
          <button
            v-for="(color, index) in product.colors"
            :key="`${color.colorCode}-${index}`"
            type="button"
            :title="`${color.colorName} (${color.totalStock ?? 0} đôi)`"
            :aria-label="`Chọn màu ${color.colorName}`"
            :aria-pressed="selectedColorIndex === index"
            class="size-[17px] rounded-full border transition"
            :class="selectedColorIndex === index ? 'border-slate-900 ring-1 ring-slate-900 ring-offset-1' : 'border-slate-300'"
            :style="{ backgroundColor: color.colorCode }"
            @click="selectedColorIndex = index"
          />
        </div>
        <span class="text-[10px] font-semibold text-slate-500">
          {{ activeStock > 0 ? `${activeStock} còn hàng` : "Hết màu này" }}
        </span>
      </div>
    </div>
  </article>
</template>
