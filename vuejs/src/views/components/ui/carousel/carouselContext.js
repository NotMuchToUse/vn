import { inject } from "vue";

export const carouselContextKey = Symbol("carousel");

export function useCarouselContext() {
  const context = inject(carouselContextKey);
  if (!context) {
    throw new Error("Carousel controls must be used inside Carousel.");
  }
  return context;
}
