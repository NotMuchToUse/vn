<script setup>
import { computed, ref } from "vue";
import {
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  MapPin,
  Minus,
  Phone,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  UserRound,
  X,
} from "@lucide/vue";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "reka-ui";
import { RouterLink } from "vue-router";
import { getCurrentUser } from "@/models/AuthModel.js";
import { getCartItemKey } from "@/models/CartModel.js";
import { useCartController } from "@/controllers/useCartController.js";
import Button from "@/views/components/ui/button/Button.vue";
import Input from "@/views/components/ui/input/Input.vue";

const currentUser = getCurrentUser();
const {
  amountToFreeShipping,
  appliedPromo,
  applyPromoCode,
  cartItems,
  checkoutError,
  completedOrder,
  customerName,
  customerPhone,
  discountAmount,
  finalizeOrder,
  initiateCheckout,
  isCheckingOut,
  itemCount,
  orderNote,
  paymentGatewayOpen,
  paymentMethod,
  promoError,
  promoInput,
  promoMessage,
  qualifiesFreeShipping,
  removeItem,
  removePromoCode,
  setQuantity,
  shippingAddress,
  shippingCity,
  shippingFee,
  shippingMethod,
  subtotal,
  total,
} = useCartController();

const empty = computed(() => cartItems.value.length === 0);

const cardNumber = ref("");
const cardHolder = ref("");
const cardExpiry = ref("");
const cardCvv = ref("");
const cardError = ref("");
const copiedMemo = ref(false);

const transferMemo = computed(
  () => `SS${String(Date.now()).slice(-6)} ${(customerPhone.value || "KHACH").replace(/\s+/g, "")}`,
);

const cities = [
  "TP. Hồ Chí Minh",
  "Hà Nội",
  "Cần Thơ",
  "Đà Nẵng",
  "Hải Phòng",
  "Bình Dương",
  "Đồng Nai",
  "Khánh Hòa",
];

const paymentMethods = [
  {
    id: "cod",
    title: "Thanh toán khi nhận hàng (COD)",
    desc: "Kiểm tra sản phẩm trước khi thanh toán tiền mặt cho shipper.",
    icon: Banknote,
  },
  {
    id: "vietqr",
    title: "Chuyển khoản ngân hàng (VietQR 24/7)",
    desc: "Quét mã QR ngân hàng — xác nhận giao dịch tức thì.",
    icon: QrCode,
  },
  {
    id: "card",
    title: "Thẻ ATM / Visa / Mastercard",
    desc: "Thanh toán trực tuyến an toàn qua cổng thẻ quốc tế & nội địa.",
    icon: CreditCard,
  },
];

const formatPrice = (price) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

function formatCardInput(event) {
  const digits = event.target.value.replace(/\D/g, "").slice(0, 16);
  cardNumber.value = digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiryInput(event) {
  const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) {
    cardExpiry.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
  } else {
    cardExpiry.value = digits;
  }
}

function fillDemoCard() {
  cardNumber.value = "4111 2222 3333 4444";
  cardHolder.value = (customerName.value || "NGUYEN MINH KHANG").toUpperCase();
  cardExpiry.value = "08/29";
  cardCvv.value = "888";
  cardError.value = "";
}

async function copyTransferMemo() {
  try {
    await navigator.clipboard.writeText(transferMemo.value);
    copiedMemo.value = true;
    setTimeout(() => {
      copiedMemo.value = false;
    }, 2000);
  } catch {}
}

async function confirmVirtualPayment() {
  cardError.value = "";
  if (paymentMethod.value === "card") {
    const digits = cardNumber.value.replace(/\s+/g, "");
    if (digits.length < 16) {
      cardError.value = "Vui lòng nhập đủ 16 chữ số trên thẻ.";
      return;
    }
    if (!cardHolder.value.trim()) {
      cardError.value = "Vui lòng nhập tên chủ thẻ.";
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/[0-9]{2}$/.test(cardExpiry.value)) {
      cardError.value = "Ngày hết hạn thẻ không hợp lệ (MM/YY).";
      return;
    }
    if (!/^[0-9]{3,4}$/.test(cardCvv.value)) {
      cardError.value = "Mã bảo mật CVV gồm 3–4 chữ số.";
      return;
    }
  }

  const refCode =
    paymentMethod.value === "vietqr"
      ? `VQR-${Date.now().toString().slice(-8)}`
      : `CARD-${cardNumber.value.replace(/\s+/g, "").slice(-4)}-${Date.now().toString().slice(-6)}`;

  await finalizeOrder({
    paymentStatus: "paid",
    transactionRef: refCode,
  });
}

function paymentLabel(method) {
  if (method === "vietqr") return "Chuyển khoản VietQR";
  if (method === "card") return "Thẻ ATM / Visa / Mastercard";
  return "Thanh toán khi nhận hàng (COD)";
}
</script>

<template>
  <section class="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-10">
    <p class="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Đơn hàng của bạn</p>
    <div class="mt-2 flex flex-wrap items-end justify-between gap-4">
      <h1 class="text-3xl font-black uppercase tracking-tight text-slate-900">Giỏ hàng & Thanh toán</h1>
      <span v-if="!empty" class="text-xs font-bold text-slate-500">{{ itemCount }} sản phẩm trong giỏ</span>
    </div>

    <!-- Biên lai đặt hàng thành công -->
    <div v-if="completedOrder" role="status" class="mt-8 border border-slate-900 bg-white p-6 shadow-sm sm:p-8">
      <div class="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-start gap-3.5">
          <span class="flex size-11 shrink-0 items-center justify-center bg-lime-100 text-lime-800">
            <CheckCircle2 class="size-6" />
          </span>
          <div>
            <p class="text-[11px] font-black uppercase tracking-[0.18em] text-green-700">Đặt hàng thành công</p>
            <h2 class="mt-1 text-xl font-black text-slate-900">
              Mã đơn hàng: {{ completedOrder.orderCode || `#${completedOrder.id}` }}
            </h2>
            <p class="mt-1 text-xs text-slate-500">
              Tồn kho sản phẩm đã được cập nhật tự động. Cảm ơn bạn đã mua sắm tại SuperSports!
            </p>
          </div>
        </div>
        <span
          class="w-fit px-3 py-1.5 text-xs font-black uppercase tracking-wide"
          :class="completedOrder.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'"
        >
          {{ completedOrder.paymentStatus === "paid" ? "Đã thanh toán" : "Thanh toán khi nhận hàng" }}
        </span>
      </div>

      <div class="mt-6 grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
        <div class="border border-slate-200 bg-slate-50 p-3.5">
          <p class="font-bold uppercase text-slate-400">Người nhận</p>
          <p class="mt-1.5 font-bold text-slate-900">{{ completedOrder.customerName }}</p>
          <p class="mt-0.5 text-slate-600">{{ completedOrder.customerPhone }}</p>
        </div>
        <div class="border border-slate-200 bg-slate-50 p-3.5">
          <p class="font-bold uppercase text-slate-400">Địa chỉ giao hàng</p>
          <p class="mt-1.5 font-semibold text-slate-800">{{ completedOrder.shippingAddress }}</p>
        </div>
        <div class="border border-slate-200 bg-slate-50 p-3.5">
          <p class="font-bold uppercase text-slate-400">Phương thức thanh toán</p>
          <p class="mt-1.5 font-bold text-slate-900">{{ paymentLabel(completedOrder.paymentMethod) }}</p>
          <p v-if="completedOrder.transactionRef" class="mt-0.5 font-mono text-[11px] text-slate-500">
            Mã GD: {{ completedOrder.transactionRef }}
          </p>
        </div>
        <div class="border border-slate-200 bg-slate-50 p-3.5">
          <p class="font-bold uppercase text-slate-400">Tổng thanh toán</p>
          <p class="mt-1.5 text-lg font-black text-[#e60000]">{{ formatPrice(completedOrder.total) }}</p>
        </div>
      </div>

      <div class="mt-6 flex flex-wrap gap-3">
        <RouterLink to="/products">
          <Button>Tiếp tục mua sắm <ArrowRight class="size-4" /></Button>
        </RouterLink>
        <Button variant="outline" @click="completedOrder = null">Đóng thông báo</Button>
      </div>
    </div>

    <!-- Giỏ hàng trống -->
    <div v-if="empty && !completedOrder" class="mt-8 border border-slate-200 bg-gray-50 px-5 py-16 text-center">
      <ShoppingBag class="mx-auto size-9 text-slate-400" />
      <p class="mt-4 text-lg font-bold text-slate-800">Giỏ hàng đang trống</p>
      <p class="mt-2 text-sm text-slate-500">Chọn mẫu giày thể thao yêu thích để bắt đầu mua sắm.</p>
      <RouterLink to="/products" class="mt-6 inline-flex">
        <Button>Tiếp tục mua sắm <ArrowRight class="size-4" /></Button>
      </RouterLink>
    </div>

    <!-- Danh sách giỏ hàng + Form thanh toán -->
    <div v-else-if="!empty" class="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_430px]">
      <div class="space-y-6">
        <!-- Thanh tiến độ miễn phí vận chuyển -->
        <div class="border border-slate-200 bg-slate-50 p-4">
          <div class="flex items-center justify-between gap-2 text-xs font-bold">
            <span class="flex items-center gap-2 text-slate-800">
              <Truck class="size-4 text-slate-900" />
              <template v-if="qualifiesFreeShipping">
                Chúc mừng! Đơn hàng của bạn được <span class="text-green-700 underline">MIỄN PHÍ VẬN CHUYỂN</span> tiêu chuẩn.
              </template>
              <template v-else>
                Mua thêm <span class="text-[#e60000]">{{ formatPrice(amountToFreeShipping) }}</span> để được miễn phí vận chuyển tiêu chuẩn.
              </template>
            </span>
          </div>
          <div class="mt-2.5 h-1.5 w-full overflow-hidden bg-slate-200">
            <div
              class="h-full store-primary-bg transition-all duration-300"
              :style="{ width: `${Math.min(100, Math.round((subtotal / 1500000) * 100))}%` }"
            />
          </div>
        </div>

        <!-- Danh sách sản phẩm trong giỏ -->
        <div class="divide-y divide-slate-200 border border-slate-200 bg-white px-4 sm:px-6">
          <article
            v-for="item in cartItems"
            :key="getCartItemKey(item)"
            class="grid grid-cols-[88px_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:gap-5"
          >
            <img v-if="item.image" :src="item.image" :alt="item.name" class="aspect-square w-full bg-gray-50 object-cover" />
            <div v-else class="flex aspect-square items-center justify-center bg-gray-50 text-xs text-slate-400">Sản phẩm</div>

            <div>
              <RouterLink :to="`/products/${item.productId}`" class="text-sm font-bold leading-5 text-slate-900 hover:underline">
                {{ item.name }}
              </RouterLink>
              <div class="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span class="font-semibold text-slate-700">{{ item.brandName }}</span>
                <span>·</span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="inline-block size-3 rounded-full border border-slate-300" :style="{ backgroundColor: item.colorCode }" />
                  {{ item.colorName }}
                </span>
                <span>·</span>
                <span>{{ item.size.us }} / EU {{ item.size.eu }}</span>
              </div>
              <p class="mt-1 text-[11px] text-slate-400">Tồn kho size này: {{ item.stock }} đôi</p>
              <p class="mt-2 text-sm font-black text-[#e60000] sm:hidden">{{ formatPrice(item.salePrice * item.quantity) }}</p>

              <div class="mt-3 flex flex-wrap items-center gap-4">
                <div class="flex h-8 w-fit items-center border border-slate-300">
                  <button
                    type="button"
                    :disabled="item.quantity <= 1"
                    class="flex size-8 items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Giảm số lượng"
                    @click="setQuantity(item, item.quantity - 1)"
                  >
                    <Minus class="size-3.5" />
                  </button>
                  <span class="w-8 text-center text-xs font-bold">{{ item.quantity }}</span>
                  <button
                    type="button"
                    :disabled="item.quantity >= item.stock"
                    class="flex size-8 items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Tăng số lượng"
                    @click="setQuantity(item, item.quantity + 1)"
                  >
                    <Plus class="size-3.5" />
                  </button>
                </div>

                <button type="button" class="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600" @click="removeItem(item)">
                  <Trash2 class="size-3.5" /> Xóa
                </button>
              </div>
            </div>

            <div class="hidden text-right sm:block">
              <p class="whitespace-nowrap pt-1 text-sm font-black text-[#e60000]">{{ formatPrice(item.salePrice * item.quantity) }}</p>
              <p v-if="item.quantity > 1" class="mt-1 text-[11px] text-slate-400">{{ formatPrice(item.salePrice) }} / đôi</p>
            </div>
          </article>
        </div>

        <!-- Thông tin giao hàng -->
        <div class="border border-slate-200 bg-white p-5 sm:p-6">
          <h2 class="flex items-center gap-2 text-base font-black uppercase tracking-wide text-slate-900">
            <MapPin class="size-4" /> Thông tin nhận hàng
          </h2>
          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <label class="block text-xs font-bold text-slate-700">
              Họ và tên người nhận *
              <div class="relative mt-1.5">
                <UserRound class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input v-model="customerName" class="pl-9" placeholder="Nguyễn Văn A" />
              </div>
            </label>
            <label class="block text-xs font-bold text-slate-700">
              Số điện thoại *
              <div class="relative mt-1.5">
                <Phone class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input v-model="customerPhone" class="pl-9" placeholder="0901 234 567" />
              </div>
            </label>
            <label class="block text-xs font-bold text-slate-700">
              Tỉnh / Thành phố *
              <select v-model="shippingCity" class="mt-1.5 h-10 w-full border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-slate-900">
                <option v-for="city in cities" :key="city" :value="city">{{ city }}</option>
              </select>
            </label>
            <label class="block text-xs font-bold text-slate-700">
              Địa chỉ chi tiết *
              <Input v-model="shippingAddress" class="mt-1.5" placeholder="Số nhà, tên đường, phường/xã..." />
            </label>
            <label class="block text-xs font-bold text-slate-700 sm:col-span-2">
              Ghi chú đơn hàng (tùy chọn)
              <Input v-model="orderNote" class="mt-1.5" placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..." />
            </label>
          </div>
        </div>

        <!-- Phương thức vận chuyển & thanh toán -->
        <div class="grid gap-6 sm:grid-cols-2">
          <div class="border border-slate-200 bg-white p-5">
            <h2 class="text-sm font-black uppercase tracking-wide text-slate-900">Vận chuyển</h2>
            <div class="mt-4 space-y-2.5">
              <label
                class="flex cursor-pointer items-start gap-3 border p-3 transition"
                :class="shippingMethod === 'standard' ? 'border-slate-900 bg-slate-50' : 'border-slate-200'"
              >
                <input v-model="shippingMethod" type="radio" value="standard" class="mt-1 accent-slate-900" />
                <div class="flex-1 text-xs">
                  <div class="flex items-center justify-between font-bold text-slate-900">
                    <span>Giao tiêu chuẩn (3–5 ngày)</span>
                    <span>{{ qualifiesFreeShipping ? "Miễn phí" : "30.000₫" }}</span>
                  </div>
                  <p class="mt-1 text-slate-500">Miễn phí cho đơn hàng từ 1.500.000₫.</p>
                </div>
              </label>
              <label
                class="flex cursor-pointer items-start gap-3 border p-3 transition"
                :class="shippingMethod === 'express' ? 'border-slate-900 bg-slate-50' : 'border-slate-200'"
              >
                <input v-model="shippingMethod" type="radio" value="express" class="mt-1 accent-slate-900" />
                <div class="flex-1 text-xs">
                  <div class="flex items-center justify-between font-bold text-slate-900">
                    <span>Giao hỏa tốc (2–4 giờ)</span>
                    <span>{{ subtotal >= 3000000 ? "Miễn phí" : "60.000₫" }}</span>
                  </div>
                  <p class="mt-1 text-slate-500">Áp dụng khu vực nội thành các thành phố lớn.</p>
                </div>
              </label>
            </div>
          </div>

          <div class="border border-slate-200 bg-white p-5">
            <h2 class="text-sm font-black uppercase tracking-wide text-slate-900">Phương thức thanh toán</h2>
            <div class="mt-4 space-y-2.5">
              <label
                v-for="method in paymentMethods"
                :key="method.id"
                class="flex cursor-pointer items-start gap-3 border p-3 transition"
                :class="paymentMethod === method.id ? 'border-slate-900 bg-slate-50' : 'border-slate-200'"
              >
                <input v-model="paymentMethod" type="radio" :value="method.id" class="mt-1 accent-slate-900" />
                <component :is="method.icon" class="mt-0.5 size-4 shrink-0 text-slate-700" />
                <div class="text-xs">
                  <p class="font-bold text-slate-900">{{ method.title }}</p>
                  <p class="mt-0.5 text-slate-500">{{ method.desc }}</p>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Cột phải: Tóm tắt đơn hàng -->
      <aside class="sticky top-28 border border-slate-200 bg-white p-5 sm:p-6">
        <h2 class="text-base font-black uppercase tracking-wide text-slate-900">Tóm tắt đơn hàng</h2>

        <!-- Mã giảm giá -->
        <div class="mt-5 border-t border-slate-200 pt-4">
          <label class="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Tag class="size-3.5" /> Mã ưu đãi
          </label>
          <div class="mt-2 flex gap-2">
            <Input
              v-model="promoInput"
              placeholder="Nhập SUPERSPORTS10, FREESHIP..."
              class="uppercase"
              :disabled="Boolean(appliedPromo)"
            />
            <Button v-if="!appliedPromo" type="button" variant="outline" @click="applyPromoCode">Áp dụng</Button>
            <Button v-else type="button" variant="outline" @click="removePromoCode">Gỡ mã</Button>
          </div>
          <div class="mt-2 flex flex-wrap gap-1.5">
            <button
              v-for="code in ['SUPERSPORTS10', 'CHAOHE200', 'FREESHIP']"
              :key="code"
              type="button"
              class="border border-dashed border-slate-300 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 hover:border-slate-900 hover:text-slate-900"
              @click="promoInput = code; applyPromoCode()"
            >
              {{ code }}
            </button>
          </div>
          <p v-if="promoMessage" class="mt-2 text-xs font-semibold text-green-700">{{ promoMessage }}</p>
          <p v-if="promoError" class="mt-2 text-xs text-red-600">{{ promoError }}</p>
        </div>

        <div class="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm">
          <div class="flex justify-between">
            <span class="text-slate-500">Tạm tính ({{ itemCount }} sản phẩm)</span>
            <span class="font-bold text-slate-900">{{ formatPrice(subtotal) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Phí giao hàng</span>
            <span class="font-bold" :class="shippingFee === 0 ? 'text-green-700' : 'text-slate-900'">
              {{ shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee) }}
            </span>
          </div>
          <div v-if="discountAmount > 0" class="flex justify-between text-green-700">
            <span>Giảm giá ({{ appliedPromo?.code }})</span>
            <span class="font-bold">-{{ formatPrice(discountAmount) }}</span>
          </div>
        </div>

        <div class="mt-5 flex items-baseline justify-between border-t border-slate-200 pt-4">
          <span class="text-sm font-bold text-slate-900">Tổng thanh toán</span>
          <span class="text-xl font-black text-[#e60000]">{{ formatPrice(total) }}</span>
        </div>

        <p v-if="!currentUser" class="mt-4 border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
          Bạn cần <RouterLink to="/login?redirect=/cart" class="font-black underline">đăng nhập</RouterLink> để tiến hành đặt hàng và lưu lịch sử đơn.
        </p>
        <p v-if="checkoutError" role="alert" class="mt-3 border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          {{ checkoutError }}
        </p>

        <Button class="mt-5 w-full" size="lg" :disabled="isCheckingOut" @click="initiateCheckout">
          <Loader2 v-if="isCheckingOut" class="size-4 animate-spin" />
          <template v-else>
            {{ paymentMethod === "cod" ? "Xác nhận đặt hàng" : "Tiếp tục thanh toán" }}
            <ArrowRight class="size-4" />
          </template>
        </Button>

        <p class="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck class="size-3.5 text-slate-700" /> Cam kết chính hãng 100% · Đổi size trong 30 ngày
        </p>
      </aside>
    </div>

    <!-- Modal Cổng Thanh Toán Ảo (VietQR & Thẻ ATM/Quốc tế) -->
    <DialogRoot v-model:open="paymentGatewayOpen">
      <DialogPortal>
        <DialogOverlay class="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-[1px]" />
        <DialogContent class="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[min(94vw,540px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto border border-slate-200 bg-white p-5 shadow-2xl sm:p-7">
          <div class="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <span class="inline-flex items-center gap-1.5 bg-slate-900 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-lime-300">
                <ShieldCheck class="size-3" /> Cổng thanh toán trực tuyến
              </span>
              <DialogTitle class="mt-2 text-lg font-black text-slate-900">
                {{ paymentMethod === "vietqr" ? "Chuyển khoản nhanh VietQR 24/7" : "Thanh toán thẻ ATM / Visa / Mastercard" }}
              </DialogTitle>
              <DialogDescription class="mt-1 text-xs text-slate-500">
                Số tiền thanh toán: <strong class="text-sm font-black text-[#e60000]">{{ formatPrice(total) }}</strong>
              </DialogDescription>
            </div>
            <DialogClose aria-label="Đóng cổng thanh toán" class="text-slate-500 hover:text-slate-900">
              <X class="size-5" />
            </DialogClose>
          </div>

          <!-- Nội dung VietQR -->
          <div v-if="paymentMethod === 'vietqr'" class="mt-5 space-y-5">
            <div class="flex flex-col items-center border border-slate-200 bg-slate-50 p-5 text-center">
              <!-- Mã QR SVG trực quan -->
              <div class="border-4 border-slate-900 bg-white p-3">
                <svg viewBox="0 0 120 120" class="size-40 text-slate-900" aria-label="Mã VietQR thanh toán">
                  <rect width="120" height="120" fill="white" />
                  <path fill="currentColor" d="M8 8h32v32H8V8zm6 6v20h20V14H14zm6 6h8v8h-8v-8zm60-12h32v32H80V8zm6 6v20h20V14H86zm6 6h8v8h-8v-8zM8 80h32v32H8V80zm6 6v20h20V86H14zm6 6h8v8h-8v-8zm28-84h8v8h-8V8zm16 0h8v16h-8V8zm-8 16h8v8h-8v-8zm-8 8h8v16h-8V32zm16 8h8v8h-8v-8zM8 48h16v8H8v-8zm24 0h8v16h-8V48zm16 8h16v8H48v-8zm24-8h8v16h-8V48zm16 0h24v8H88v-8zm-40 16h8v16h-8V64zm16 8h16v8H64v-8zm24 0h8v16h-8V72zm16 8h8v8h-8v-8zM48 88h16v8H48v-8zm24 0h8v24h-8V88zm16 8h24v8H88v-8zm-40 8h16v8H48v-8zm40 8h8v8h-8v-8zm16 0h8v8h-8v-8z" />
                </svg>
              </div>
              <p class="mt-3 text-xs font-bold text-slate-800">Mở ứng dụng Ngân hàng hoặc Ví điện tử để quét mã</p>
              <p class="mt-1 text-[11px] text-slate-500">Hệ thống mô phỏng đối soát tự động sau khi bạn xác nhận</p>
            </div>

            <div class="space-y-2.5 border border-slate-200 p-4 text-xs">
              <div class="flex justify-between">
                <span class="text-slate-500">Ngân hàng thụ hưởng</span>
                <span class="font-bold text-slate-900">MB Bank (Ngân hàng Quân Đội)</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Số tài khoản</span>
                <span class="font-mono font-bold text-slate-900">0901 234 567 89</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Chủ tài khoản</span>
                <span class="font-bold text-slate-900">CONG TY TNHH SUPERSPORTS VN</span>
              </div>
              <div class="flex items-center justify-between border-t border-slate-100 pt-2.5">
                <span class="text-slate-500">Nội dung chuyển khoản</span>
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 font-mono font-bold text-slate-900 hover:bg-slate-200"
                  @click="copyTransferMemo"
                >
                  {{ transferMemo }}
                  <Check v-if="copiedMemo" class="size-3.5 text-green-700" />
                  <Copy v-else class="size-3.5" />
                </button>
              </div>
            </div>
          </div>

          <!-- Nội dung Thẻ ATM / Visa / Mastercard -->
          <div v-else class="mt-5 space-y-4">
            <!-- Thẻ trực quan -->
            <div class="store-primary-bg p-5 text-white shadow-inner">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-black uppercase tracking-[0.2em] text-lime-300">SUPERSPORTS PAY</span>
                <CreditCard class="size-5 text-slate-300" />
              </div>
              <p class="mt-5 font-mono text-lg font-bold tracking-widest">
                {{ cardNumber || "•••• •••• •••• ••••" }}
              </p>
              <div class="mt-5 flex items-end justify-between text-xs">
                <div>
                  <p class="text-[9px] uppercase text-slate-400">Chủ thẻ</p>
                  <p class="mt-0.5 font-bold uppercase">{{ cardHolder || customerName || "CHU THE" }}</p>
                </div>
                <div class="text-right">
                  <p class="text-[9px] uppercase text-slate-400">Hết hạn</p>
                  <p class="mt-0.5 font-mono font-bold">{{ cardExpiry || "MM/YY" }}</p>
                </div>
              </div>
            </div>

            <div class="flex justify-end">
              <button type="button" class="text-xs font-bold text-slate-700 underline hover:text-black" @click="fillDemoCard">
                Điền nhanh thông tin thẻ thử nghiệm
              </button>
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <label class="block text-xs font-bold text-slate-700 sm:col-span-2">
                Số thẻ (16 số)
                <Input :model-value="cardNumber" class="mt-1 font-mono" placeholder="4111 2222 3333 4444" @input="formatCardInput" />
              </label>
              <label class="block text-xs font-bold text-slate-700 sm:col-span-2">
                Tên in trên thẻ (không dấu)
                <Input v-model="cardHolder" class="mt-1 uppercase" placeholder="NGUYEN MINH KHANG" />
              </label>
              <label class="block text-xs font-bold text-slate-700">
                Ngày hết hạn (MM/YY)
                <Input :model-value="cardExpiry" class="mt-1 font-mono" placeholder="08/29" @input="formatExpiryInput" />
              </label>
              <label class="block text-xs font-bold text-slate-700">
                Mã bảo mật (CVV)
                <Input v-model="cardCvv" type="password" maxlength="4" class="mt-1 font-mono" placeholder="•••" />
              </label>
            </div>
            <p v-if="cardError" class="text-xs font-semibold text-red-600">{{ cardError }}</p>
          </div>

          <div class="mt-6 flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <DialogClose as-child>
              <Button type="button" variant="outline" :disabled="isCheckingOut">Hủy giao dịch</Button>
            </DialogClose>
            <Button type="button" :disabled="isCheckingOut" @click="confirmVirtualPayment">
              <Loader2 v-if="isCheckingOut" class="size-4 animate-spin" />
              <template v-else>
                {{ paymentMethod === "vietqr" ? "Tôi đã chuyển khoản" : `Thanh toán ${formatPrice(total)}` }}
              </template>
            </Button>
          </div>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  </section>
</template>
