<script setup>
import { ChevronRight } from "@lucide/vue";
import { useCarouselContext } from "@/views/components/ui/carousel/carouselContext.js";

defineOptions({ inheritAttrs: false });

defineProps({
  label: { type: String, default: "Tiếp theo" },
});

const { canScrollNext, emblaApi } = useCarouselContext();
const defaultClass =
  "flex size-10 items-center justify-center border border-slate-300 bg-white text-slate-900 transition store-accent-border-hover store-primary-on-hover hover:text-white disabled:cursor-not-allowed disabled:opacity-35";
</script>

<template>
  <button
    v-bind="$attrs"
    type="button"
    :aria-label="label"
    :disabled="!canScrollNext"
    :class="$attrs.class || defaultClass"
    @click="emblaApi?.scrollNext()"
  >
    <ChevronRight class="size-5" />
  </button>
</template>
