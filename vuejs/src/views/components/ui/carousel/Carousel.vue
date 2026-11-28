<script setup>
import { provide, ref, watch } from "vue";
import useEmblaCarousel from "embla-carousel-vue";
import { carouselContextKey } from "@/views/components/ui/carousel/carouselContext.js";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  options: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(["ready", "select"]);
const [emblaRef, emblaApi] = useEmblaCarousel(props.options);
const selectedIndex = ref(0);
const slideCount = ref(0);
const canScrollPrev = ref(false);
const canScrollNext = ref(false);

function syncState() {
  const api = emblaApi.value;
  if (!api) return;
  selectedIndex.value = api.selectedScrollSnap();
  slideCount.value = api.scrollSnapList().length;
  canScrollPrev.value = api.canScrollPrev();
  canScrollNext.value = api.canScrollNext();
  emit("select", selectedIndex.value);
}

watch(
  emblaApi,
  (api) => {
    if (!api) return;
    syncState();
    emit("ready", api);
    api.on("select", syncState);
    api.on("reInit", syncState);
  },
  { flush: "post" },
);

provide(carouselContextKey, {
  canScrollNext,
  canScrollPrev,
  emblaApi,
  emblaRef,
  selectedIndex,
  slideCount,
});
</script>

<template>
  <div v-bind="$attrs" class="relative">
    <slot
      :embla-api="emblaApi"
      :selected-index="selectedIndex"
      :slide-count="slideCount"
    />
  </div>
</template>
