<script setup>
import { computed } from "vue";
import { useHomeController } from "@/controllers/useHomeController.js";
import { useStorefrontSettingsController } from "@/controllers/useStorefrontSettingsController.js";
import BrandGridSection from "@/views/components/home/BrandGridSection.vue";
import BrandMarquee from "@/views/components/home/BrandMarquee.vue";
import CategorySection from "@/views/components/home/CategorySection.vue";
import FullWidthBanner from "@/views/components/home/FullWidthBanner.vue";
import HeroCarousel from "@/views/components/home/HeroCarousel.vue";
import ProductSliderSection from "@/views/components/home/ProductSliderSection.vue";
import PromoBannerGrid from "@/views/components/home/PromoBannerGrid.vue";

const {
  banners,
  bestSellerProducts,
  brands,
  categories,
  featuredProducts,
  isLoading,
  loadError,
  loadHomeData,
  newProducts,
} = useHomeController();
const { settings } = useStorefrontSettingsController();

const visibleHomeSections = computed(() =>
  (settings.value.homeSections ?? [])
    .filter((section) => section.enabled)
    .map((section) => section.id),
);
</script>

<template>
  <div>
    <div v-if="loadError" role="alert" class="mx-auto my-6 flex max-w-[1440px] items-center justify-between gap-4 border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
      <span>{{ loadError }}</span>
      <button type="button" class="shrink-0 font-bold underline underline-offset-2" @click="loadHomeData">
        Thử tải lại
      </button>
    </div>

    <template v-for="section in visibleHomeSections" :key="section">
      <section
        v-if="section === 'hero' && isLoading && !banners"
        class="store-primary-bg flex min-h-[480px] items-center justify-center px-4 text-center text-sm font-semibold text-white sm:min-h-[560px]"
      >
        Đang tải cửa hàng...
      </section>
      <HeroCarousel
        v-else-if="section === 'hero' && banners?.heroSlides?.length"
        :slides="banners.heroSlides"
      />
      <BrandMarquee v-else-if="section === 'brandMarquee'" :brands="brands" />
      <PromoBannerGrid
        v-else-if="section === 'promoGrid'"
        :banners="banners?.promoGrid ?? []"
      />
      <ProductSliderSection
        v-else-if="section === 'featuredProducts'"
        title="Sản phẩm nổi bật"
        section-id="san-pham-noi-bat"
        :products="featuredProducts"
      />
      <ProductSliderSection
        v-else-if="section === 'newProducts'"
        title="Sản phẩm mới nhất"
        section-id="san-pham-moi"
        :products="newProducts"
      />
      <ProductSliderSection
        v-else-if="section === 'bestSellerProducts'"
        title="Sản phẩm bán chạy"
        section-id="san-pham-ban-chay"
        :products="bestSellerProducts"
      />
      <FullWidthBanner
        v-else-if="section === 'fullBanner'"
        :banner="banners?.fullBanner ?? null"
      />
      <CategorySection
        v-else-if="section === 'categories'"
        :categories="categories"
      />
      <BrandGridSection v-else-if="section === 'brands'" :brands="brands" />
    </template>
  </div>
</template>
