<script setup>
import { computed } from "vue";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "@lucide/vue";
import { RouterLink } from "vue-router";
import { getCurrentUser } from "@/models/AuthModel.js";
import { useCartController } from "@/controllers/useCartController.js";
import Button from "@/views/components/ui/button/Button.vue";
import Input from "@/views/components/ui/input/Input.vue";

const currentUser = getCurrentUser();
const {
  cartItems,
  checkout,
  checkoutError,
  isCheckingOut,
  orderCreated,
  removeItem,
  setQuantity,
  shippingAddress,
  total,
} = useCartController();
const formatPrice = (price) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(price);
const empty = computed(() => cartItems.value.length === 0);

function itemKey(item) {
  return `${item.productId}:${item.colorCode}:${item.size.us}:${item.size.eu}`;
}
</script>

<template>
  <section class="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-10">
    <p class="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Đơn hàng của bạn</p>
    <h1 class="mt-2 text-3xl font-black uppercase tracking-tight text-slate-900">Giỏ hàng</h1>

    <div v-if="orderCreated" role="status" class="mt-6 border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800">
      Đặt hàng thành công. Cảm ơn bạn đã mua sắm tại SuperSports.
    </div>

    <div v-if="empty" class="mt-8 border border-slate-200 bg-gray-50 px-5 py-16 text-center">
      <ShoppingBag class="mx-auto size-9 text-slate-400" />
      <p class="mt-4 text-lg font-bold text-slate-800">Giỏ hàng đang trống</p>
      <p class="mt-2 text-sm text-slate-500">Chọn sản phẩm yêu thích để bắt đầu mua sắm.</p>
      <RouterLink to="/products" class="mt-6 inline-flex">
        <Button>Tiếp tục mua sắm <ArrowRight class="size-4" /></Button>
      </RouterLink>
    </div>

    <div v-else class="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div class="divide-y divide-slate-200 border-y border-slate-200">
        <article v-for="item in cartItems" :key="itemKey(item)" class="grid grid-cols-[88px_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:gap-5">
          <img v-if="item.image" :src="item.image" :alt="item.name" class="aspect-square w-full bg-gray-50 object-cover" />
          <div v-else class="flex aspect-square items-center justify-center bg-gray-50 text-xs text-slate-400">Sản phẩm</div>
          <div>
            <RouterLink :to="`/products/${item.productId}`" class="text-sm font-bold leading-5 text-slate-900 hover:underline">{{ item.name }}</RouterLink>
            <p class="mt-2 text-xs text-slate-500">{{ item.brandName }} · {{ item.colorName }} · {{ item.size.us }} / EU {{ item.size.eu }}</p>
            <p class="mt-2 text-sm font-black text-[#e60000] sm:hidden">{{ formatPrice(item.salePrice) }}</p>
            <div class="mt-3 flex h-8 w-fit items-center border border-slate-300">
              <button type="button" :disabled="item.quantity <= 1" class="flex size-8 items-center justify-center disabled:cursor-not-allowed disabled:opacity-40" aria-label="Giảm số lượng" @click="setQuantity(item, item.quantity - 1)">
                <Minus class="size-3.5" />
              </button>
              <span class="w-8 text-center text-xs font-bold">{{ item.quantity }}</span>
              <button type="button" :disabled="item.quantity >= item.stock" class="flex size-8 items-center justify-center disabled:cursor-not-allowed disabled:opacity-40" aria-label="Tăng số lượng" @click="setQuantity(item, item.quantity + 1)">
                <Plus class="size-3.5" />
              </button>
            </div>
            <button type="button" class="mt-2 flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600" @click="removeItem(item)">
              <Trash2 class="size-3.5" /> Xóa
            </button>
          </div>
          <p class="hidden whitespace-nowrap pt-1 text-sm font-black text-[#e60000] sm:block">{{ formatPrice(item.salePrice * item.quantity) }}</p>
        </article>
      </div>

      <aside class="border border-slate-200 p-5 sm:p-6">
        <h2 class="text-base font-black uppercase tracking-wide">Tóm tắt đơn hàng</h2>
        <div class="mt-5 flex justify-between border-t border-slate-200 pt-4 text-sm">
          <span class="text-slate-500">Tạm tính</span>
          <span class="font-bold">{{ formatPrice(total) }}</span>
        </div>
        <div class="mt-4 flex justify-between text-sm">
          <span class="text-slate-500">Phí giao hàng</span>
          <span class="font-bold">Tính sau</span>
        </div>
        <div class="mt-5 flex justify-between border-t border-slate-200 pt-4 text-sm">
          <span class="font-bold">Tổng cộng</span>
          <span class="text-lg font-black text-[#e60000]">{{ formatPrice(total) }}</span>
        </div>
        <label class="mt-5 block text-xs font-bold text-slate-700">
          Địa chỉ giao hàng
          <Input v-model="shippingAddress" class="mt-2" placeholder="Số nhà, đường, quận/huyện..." />
        </label>
        <p v-if="!currentUser" class="mt-3 text-xs leading-5 text-slate-500">
          Bạn cần <RouterLink to="/login" class="font-bold underline">đăng nhập</RouterLink> để đặt hàng.
        </p>
        <p v-if="checkoutError" role="alert" class="mt-3 text-xs text-red-600">{{ checkoutError }}</p>
        <Button class="mt-5 w-full" size="lg" :disabled="isCheckingOut" @click="checkout">
          {{ isCheckingOut ? "Đang tạo đơn..." : "Đặt hàng" }}
          <ArrowRight class="size-4" />
        </Button>
      </aside>
    </div>
  </section>
</template>
