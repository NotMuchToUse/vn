<script setup>
import { ref } from "vue";
import { Check, ChevronRight, Minus, Plus, ShoppingBag } from "@lucide/vue";
import { RouterLink } from "vue-router";
import { useProductDetailController } from "@/controllers/useProductController.js";
import Button from "@/views/components/ui/button/Button.vue";
import Badge from "@/views/components/ui/badge/Badge.vue";

const {
  actionError,
  addProductToCart,
  addedToCart,
  availableSizes,
  isLoading,
  loadError,
  maxAddableQuantity,
  product,
  quantity,
  selectColor,
  selectedColor,
  selectedColorIndex,
  selectedImage,
  selectedImageIndex,
  selectedSize,
} = useProductDetailController();
const imageUnavailable = ref(false);

function formatPrice(price) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);
}
</script>

<template>
  <section class="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
    <div v-if="isLoading" class="py-24 text-center text-sm text-slate-500">Đang tải sản phẩm...</div>
    <div v-else-if="loadError || !product" role="alert" class="border border-red-200 bg-red-50 p-6 text-sm text-red-700">
      {{ loadError || "Không tìm thấy sản phẩm." }}
      <RouterLink to="/products" class="ml-2 font-bold underline">Quay lại danh sách</RouterLink>
    </div>
    <template v-else>
      <nav aria-label="Đường dẫn" class="mb-7 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <RouterLink to="/" class="hover:text-slate-900">Trang chủ</RouterLink>
        <ChevronRight class="size-3" />
        <RouterLink to="/products" class="hover:text-slate-900">Sản phẩm</RouterLink>
        <ChevronRight class="size-3" />
        <span>{{ product.name }}</span>
      </nav>

      <div class="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div class="grid gap-3 sm:grid-cols-[82px_minmax(0,1fr)]">
          <div class="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col">
            <button
              v-for="(image, index) in selectedColor?.images ?? []"
              :key="image"
              type="button"
              class="size-[72px] shrink-0 overflow-hidden border"
              :class="selectedImageIndex === index ? 'border-slate-900' : 'border-slate-200'"
              :aria-label="`Xem ảnh ${index + 1}`"
              @click="selectedImageIndex = index; imageUnavailable = false"
            >
              <img :src="image" :alt="`${product.name} ${index + 1}`" class="size-full object-cover" />
            </button>
          </div>
          <div class="order-1 relative min-h-[360px] bg-gray-50 sm:order-2 sm:min-h-[560px]">
            <img v-if="selectedImage && !imageUnavailable" :src="selectedImage" :alt="product.name" class="absolute inset-0 size-full object-cover" @error="imageUnavailable = true" />
            <div v-else class="absolute inset-0 flex items-center justify-center text-sm font-semibold text-slate-400">Hình ảnh sản phẩm</div>
            <Badge v-if="product.discountPercent" variant="sale" class="absolute left-4 top-4">-{{ product.discountPercent }}%</Badge>
          </div>
        </div>

        <div>
          <p class="text-xs font-black uppercase tracking-[0.2em] text-slate-500">{{ product.brandName }} · {{ product.categorySlug }}</p>
          <h1 class="mt-3 text-3xl font-black uppercase leading-tight tracking-tight text-slate-900 sm:text-4xl">{{ product.name }}</h1>
          <div class="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold tracking-wide text-slate-500">
            <span>Mã sản phẩm: {{ product.sku }}</span>
            <span>·</span>
            <span>Tổng kho: {{ product.totalStock }} đôi</span>
          </div>
          <div class="mt-6 flex flex-wrap items-baseline gap-3">
            <span class="text-2xl font-black text-[#e60000]">{{ formatPrice(product.salePrice) }}</span>
            <span v-if="product.originalPrice > product.salePrice" class="text-sm text-slate-400 line-through">{{ formatPrice(product.originalPrice) }}</span>
          </div>
          <p class="mt-5 max-w-xl text-sm leading-6 text-slate-600">{{ product.description }}</p>

          <div class="mt-7 border-t border-slate-200 pt-6">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-black uppercase tracking-wide">Màu sắc</h2>
              <span class="text-xs font-semibold text-slate-700">
                {{ selectedColor?.colorName }} ({{ selectedColor?.totalStock ?? 0 }} đôi)
              </span>
            </div>
            <div class="mt-3 flex flex-wrap gap-3">
              <button
                v-for="(color, index) in product.colors"
                :key="`${color.colorCode}-${index}`"
                type="button"
                :aria-label="`Chọn màu ${color.colorName}`"
                :aria-pressed="selectedColorIndex === index"
                class="size-9 rounded-full border transition"
                :class="selectedColorIndex === index ? 'border-slate-900 ring-2 ring-slate-900 ring-offset-2' : 'border-slate-300'"
                :style="{ backgroundColor: color.colorCode }"
                @click="selectColor(index); imageUnavailable = false"
              />
            </div>
          </div>

          <div class="mt-7 border-t border-slate-200 pt-6">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-black uppercase tracking-wide">Kích cỡ ({{ selectedColor?.colorName }})</h2>
              <span class="text-xs text-slate-500">Bảng size US / EU / CM</span>
            </div>
            <div class="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              <button
                v-for="size in availableSizes"
                :key="`${selectedColorIndex}-${size.us}-${size.eu}`"
                type="button"
                :disabled="size.stock === 0"
                :aria-pressed="selectedSize === size"
                class="border px-2 py-3 text-center transition"
                :class="[
                  size.stock === 0 ? 'cursor-not-allowed bg-slate-100 text-slate-300 line-through' : 'text-slate-800 hover:border-slate-900',
                  selectedSize === size ? 'border-slate-900 store-primary-bg text-white' : 'border-slate-200 bg-white',
                ]"
                @click="selectedSize = size"
              >
                <span class="block text-xs font-bold">{{ size.us }}</span>
                <span class="mt-1 block text-[10px] opacity-70">EU {{ size.eu }} · {{ size.cm }} cm</span>
                <span class="mt-1 block text-[10px] font-semibold" :class="selectedSize === size ? 'text-lime-300' : 'text-slate-500'">
                  {{ size.stock > 0 ? `Còn ${size.stock}` : "Hết hàng" }}
                </span>
              </button>
            </div>
          </div>

          <div class="mt-7 flex flex-wrap items-center gap-3">
            <div class="flex h-12 items-center border border-slate-300">
              <button type="button" class="flex size-11 items-center justify-center hover:bg-slate-50" aria-label="Giảm số lượng" @click="quantity = Math.max(1, quantity - 1)">
                <Minus class="size-4" />
              </button>
              <span class="w-8 text-center text-sm font-bold">{{ quantity }}</span>
              <button
                type="button"
                :disabled="!selectedSize || quantity >= maxAddableQuantity"
                class="flex size-11 items-center justify-center hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Tăng số lượng"
                @click="quantity++"
              >
                <Plus class="size-4" />
              </button>
            </div>
            <Button size="lg" class="flex-1" :disabled="!selectedSize || maxAddableQuantity === 0" @click="addProductToCart">
              <ShoppingBag class="size-4" />
              {{ !selectedSize || maxAddableQuantity === 0 ? "Đã hết tồn kho" : "Thêm vào giỏ hàng" }}
            </Button>
          </div>
          <p v-if="selectedSize" class="mt-2 text-xs text-slate-500">
            Còn {{ selectedSize.stock }} sản phẩm cho màu {{ selectedColor?.colorName }} · Size {{ selectedSize.us }}
          </p>
          <p v-if="actionError" role="alert" class="mt-3 text-sm text-red-600">{{ actionError }}</p>
          <p v-if="addedToCart" role="status" class="mt-3 flex items-center gap-2 text-sm font-semibold text-green-700">
            <Check class="size-4" /> Đã thêm sản phẩm vào giỏ hàng.
            <RouterLink to="/cart" class="underline underline-offset-2">Xem giỏ hàng</RouterLink>
          </p>
        </div>
      </div>
    </template>
  </section>
</template>
