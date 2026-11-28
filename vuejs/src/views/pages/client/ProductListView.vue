<script setup>
import { Search } from "@lucide/vue";
import { useProductController } from "@/controllers/useProductController.js";
import ProductCard from "@/views/components/product/ProductCard.vue";
import ProductFilterSidebar from "@/views/components/product/ProductFilterSidebar.vue";
import Input from "@/views/components/ui/input/Input.vue";
import Button from "@/views/components/ui/button/Button.vue";

const {
  categories,
  brands,
  currentPage,
  filteredProducts,
  isLoading,
  loadError,
  loadProducts,
  maxPrice,
  minPrice,
  pageCount,
  paginatedProducts,
  resetFilters,
  searchQuery,
  selectedBrand,
  selectedCategory,
  selectedGender,
  selectedSize,
  setSizeSystem,
  sizeSystem,
} = useProductController();
</script>

<template>
  <section class="mx-auto max-w-[1440px] px-4 py-9 sm:px-6 lg:px-10 lg:py-12">
    <div class="mb-8 border-b border-slate-200 pb-6">
      <p class="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Tìm đôi giày phù hợp</p>
      <h1 class="mt-2 text-3xl font-black uppercase tracking-tight text-slate-900 sm:text-4xl">Tất cả sản phẩm</h1>
      <p class="mt-2 text-sm text-slate-500">{{ filteredProducts.length }} sản phẩm</p>
    </div>

    <div class="mb-6 flex h-12 items-center gap-3 border border-slate-300 px-3 focus-within:border-slate-900">
      <Search class="size-5 shrink-0 text-slate-500" />
      <Input v-model="searchQuery" type="search" class="h-full border-0 px-0 shadow-none focus:ring-0" placeholder="Tìm tên giày, mã sản phẩm, thương hiệu..." />
    </div>

    <div class="grid items-start gap-7 lg:grid-cols-[250px_minmax(0,1fr)]">
      <ProductFilterSidebar
        :categories="categories"
        :brands="brands"
        :selected-category="selectedCategory"
        :selected-brand="selectedBrand"
        :selected-gender="selectedGender"
        :min-price="minPrice"
        :max-price="maxPrice"
        :size-system="sizeSystem"
        :selected-size="selectedSize"
        @update:selected-category="selectedCategory = $event"
        @update:selected-brand="selectedBrand = $event"
        @update:selected-gender="selectedGender = $event"
        @update:min-price="minPrice = $event"
        @update:max-price="maxPrice = $event"
        @update:size-system="setSizeSystem($event)"
        @update:selected-size="selectedSize = $event"
        @reset="resetFilters"
      />

      <div>
        <div v-if="isLoading" class="py-24 text-center text-sm text-slate-500">Đang tải sản phẩm...</div>
        <div v-else-if="loadError" role="alert" class="border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {{ loadError }}
          <Button variant="outline" size="sm" class="ml-3" @click="loadProducts">Thử lại</Button>
        </div>
        <div v-else-if="paginatedProducts.length" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <ProductCard v-for="product in paginatedProducts" :key="product.id" :product="product" />
        </div>
        <div v-else class="border border-dashed border-slate-300 bg-gray-50 px-5 py-16 text-center text-sm text-slate-500">
          Không tìm thấy sản phẩm phù hợp với bộ lọc.
        </div>

        <nav v-if="!isLoading && pageCount > 1" aria-label="Phân trang sản phẩm" class="mt-8 flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" :disabled="currentPage <= 1" @click="currentPage--">Trước</Button>
          <Button
            v-for="page in pageCount"
            :key="page"
            size="sm"
            :variant="currentPage === page ? 'secondary' : 'outline'"
            :aria-current="currentPage === page ? 'page' : undefined"
            @click="currentPage = page"
          >
            {{ page }}
          </Button>
          <Button variant="outline" size="sm" :disabled="currentPage >= pageCount" @click="currentPage++">Tiếp</Button>
        </nav>
      </div>
    </div>
  </section>
</template>
