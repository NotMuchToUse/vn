<script setup>
import ProductCard from "@/views/components/product/ProductCard.vue";
import Carousel from "@/views/components/ui/carousel/Carousel.vue";
import CarouselContent from "@/views/components/ui/carousel/CarouselContent.vue";
import CarouselItem from "@/views/components/ui/carousel/CarouselItem.vue";
import CarouselNext from "@/views/components/ui/carousel/CarouselNext.vue";
import CarouselPrevious from "@/views/components/ui/carousel/CarouselPrevious.vue";

defineProps({
  title: {
    type: String,
    required: true,
  },
  products: {
    type: Array,
    default: () => [],
  },
  sectionId: {
    type: String,
    required: true,
  },
});

</script>

<template>
  <section :id="sectionId" class="mx-auto max-w-[1440px] px-4 py-11 sm:px-6 lg:px-10 lg:py-14">
    <Carousel
      v-if="products.length"
      :options="{ align: 'start', containScroll: 'trimSnaps', dragFree: true }"
    >
      <div class="mb-6 flex items-end justify-between">
        <div>
          <p class="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">SuperSports selection</p>
          <h2 class="mt-2 text-2xl font-black uppercase tracking-tight text-slate-900 sm:text-3xl">{{ title }}</h2>
        </div>
        <div class="flex gap-2">
          <CarouselPrevious label="Kéo sản phẩm sang trái" class="slider-control" />
          <CarouselNext label="Kéo sản phẩm sang phải" class="slider-control" />
        </div>
      </div>
      <CarouselContent content-class="-ml-3 sm:-ml-4">
        <CarouselItem
          v-for="product in products"
          :key="product.id"
          class="flex-[0_0_78%] pl-3 sm:flex-[0_0_42%] sm:pl-4 md:flex-[0_0_32%] lg:flex-[0_0_25%]"
        >
          <ProductCard :product="product" />
        </CarouselItem>
      </CarouselContent>
    </Carousel>
    <div v-else class="border border-dashed border-slate-300 px-6 py-12 text-center text-sm text-slate-500">
      Chưa có sản phẩm trong danh mục này.
    </div>
  </section>
</template>

<style scoped>
.slider-control {
  display: flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  border: 1px solid #cbd5e1;
  color: #0f172a;
  transition: background-color 150ms ease, color 150ms ease;
}

.slider-control:hover:not(:disabled) {
  border-color: var(--store-primary, #0f172a);
  background: var(--store-primary, #0f172a);
  color: white;
}

.slider-control:disabled {
  cursor: not-allowed;
  opacity: 0.35;
}
</style>
