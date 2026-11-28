<script setup>
import { useCarouselContext } from "@/views/components/ui/carousel/carouselContext.js";

defineProps({
  contentClass: { type: String, default: "" },
});

const { emblaRef } = useCarouselContext();
</script>

<template>
  <div ref="emblaRef" class="overflow-hidden">
    <div class="flex touch-pan-y" :class="contentClass">
      <slot />
    </div>
  </div>
</template>
