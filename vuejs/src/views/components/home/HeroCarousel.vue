<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { ChevronRight } from "@lucide/vue";
import { RouterLink } from "vue-router";
import Carousel from "@/views/components/ui/carousel/Carousel.vue";
import CarouselContent from "@/views/components/ui/carousel/CarouselContent.vue";
import CarouselItem from "@/views/components/ui/carousel/CarouselItem.vue";
import CarouselNext from "@/views/components/ui/carousel/CarouselNext.vue";
import CarouselPrevious from "@/views/components/ui/carousel/CarouselPrevious.vue";

defineProps({
  slides: {
    type: Array,
    default: () => [],
  },
});

const emblaApi = ref(null);
const brokenImages = ref([]);
let autoplayId;

function setImageUnavailable(slideId) {
  if (!brokenImages.value.includes(slideId)) {
    brokenImages.value = [...brokenImages.value, slideId];
  }
}

onMounted(() => {
  autoplayId = window.setInterval(() => emblaApi.value?.scrollNext(), 6000);
});

onBeforeUnmount(() => {
  window.clearInterval(autoplayId);
});
</script>

<template>
  <section aria-label="Chiến dịch nổi bật" class="relative overflow-hidden store-primary-bg">
    <Carousel
      :options="{ loop: true, align: 'start' }"
      @ready="emblaApi = $event"
      v-slot="{ selectedIndex, slideCount }"
    >
      <CarouselContent>
        <CarouselItem v-for="slide in slides" :key="slide.id">
          <article class="relative">
          <div class="relative min-h-[480px] sm:min-h-[560px] lg:min-h-[640px]">
            <img
              v-if="!brokenImages.includes(slide.id)"
              :src="slide.image"
              :alt="slide.title"
              class="absolute inset-0 size-full object-cover"
              @error="setImageUnavailable(slide.id)"
            />
            <div v-else class="absolute inset-0 bg-gradient-to-br from-slate-800 to-[#0f172a]" />
            <div class="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
            <div class="relative mx-auto flex min-h-[480px] max-w-[1440px] items-center px-6 py-16 sm:min-h-[560px] sm:px-12 lg:min-h-[640px] lg:px-20">
              <div class="max-w-2xl text-white">
                <p class="store-accent-text text-xs font-black uppercase tracking-[0.3em] sm:text-sm">
                  {{ slide.subtitle }}
                </p>
                <h1 class="mt-4 text-4xl font-black uppercase leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
                  {{ slide.title }}
                </h1>
                <RouterLink
                  :to="slide.link"
                  class="mt-8 inline-flex h-12 items-center gap-3 rounded-sm store-accent-bg px-6 text-sm font-black uppercase tracking-wide text-black transition store-accent-hover"
                >
                  {{ slide.ctaText }}
                  <ChevronRight class="size-4" />
                </RouterLink>
              </div>
            </div>
          </div>
          </article>
        </CarouselItem>
      </CarouselContent>

      <CarouselPrevious
        label="Chiến dịch trước"
        class="absolute left-3 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/20 text-white transition hover:bg-black/60 disabled:cursor-pointer disabled:opacity-60 sm:left-8 sm:size-12"
      />
      <CarouselNext
        label="Chiến dịch tiếp theo"
        class="absolute right-3 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/20 text-white transition hover:bg-black/60 disabled:cursor-pointer disabled:opacity-60 sm:right-8 sm:size-12"
      />
      <div class="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        <button
          v-for="index in slideCount"
          :key="index"
          type="button"
          :aria-label="`Chuyển đến chiến dịch ${index}`"
          class="h-1.5 rounded-full transition-all"
          :class="selectedIndex === index - 1 ? 'w-8 store-accent-bg' : 'w-4 bg-white/60'"
          @click="emblaApi?.scrollTo(index - 1)"
        />
      </div>
    </Carousel>
  </section>
</template>
