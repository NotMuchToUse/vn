<script setup>
import { computed, ref, watch } from "vue";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Package,
  RefreshCw,
  ShoppingBag,
  Trash2,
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
import { getCurrentUser, updateCurrentUserProfile } from "@/models/AuthModel.js";
import {
  getCartItemKey,
  getCartItems,
  getCartTotal,
  removeCartItem,
} from "@/models/CartModel.js";
import { cancelOrder, getOrders } from "@/models/OrderModel.js";
import Button from "@/views/components/ui/button/Button.vue";
import Input from "@/views/components/ui/input/Input.vue";

const open = defineModel("open", { type: Boolean, default: false });

const currentUser = getCurrentUser();
const cartItems = getCartItems();
const activeTab = ref("orders");
const orders = ref([]);
const isLoadingOrders = ref(false);
const cancellingId = ref(null);
const actionError = ref("");
const actionSuccess = ref("");

const profileName = ref("");
const profilePhone = ref("");
const profileCity = ref("TP. Hồ Chí Minh");
const profileAddress = ref("");
const isSavingProfile = ref(false);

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

const statusMeta = {
  pending: { label: "Chờ xử lý", cls: "bg-amber-100 text-amber-800" },
  processing: { label: "Đang chuẩn bị", cls: "bg-blue-100 text-blue-800" },
  shipped: { label: "Đang giao hàng", cls: "bg-indigo-100 text-indigo-800" },
  completed: { label: "Hoàn tất", cls: "bg-green-100 text-green-800" },
  cancelled: { label: "Đã hủy", cls: "bg-red-100 text-red-700" },
};

const totalSpent = computed(() =>
  orders.value
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total || 0), 0),
);

const cartCount = computed(() =>
  cartItems.value.reduce((sum, item) => sum + item.quantity, 0),
);

const cartSubtotal = computed(() => getCartTotal());

const formatPrice = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "—";

async function loadUserOrders() {
  if (!currentUser.value?.id) return;
  isLoadingOrders.value = true;
  actionError.value = "";
  try {
    const data = await getOrders(currentUser.value.id);
    orders.value = [...data].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
  } catch (error) {
    actionError.value =
      error instanceof Error ? error.message : "Không thể tải danh sách đơn hàng.";
  } finally {
    isLoadingOrders.value = false;
  }
}

watch(open, (isOpen) => {
  if (isOpen && currentUser.value) {
    profileName.value = currentUser.value.name ?? "";
    profilePhone.value = currentUser.value.phone ?? "";
    profileCity.value = currentUser.value.city ?? "TP. Hồ Chí Minh";
    profileAddress.value = currentUser.value.address ?? "";
    actionError.value = "";
    actionSuccess.value = "";
    loadUserOrders();
  }
});

async function handleCancelOrder(order) {
  if (!window.confirm(`Bạn chắc chắn muốn hủy đơn hàng ${order.orderCode || `#${order.id}`}?`)) {
    return;
  }
  cancellingId.value = order.id;
  actionError.value = "";
  actionSuccess.value = "";
  try {
    await cancelOrder(order);
    actionSuccess.value = `Đã hủy đơn hàng ${order.orderCode || `#${order.id}`} và hoàn trả tồn kho.`;
    await loadUserOrders();
  } catch (error) {
    actionError.value =
      error instanceof Error ? error.message : "Không thể hủy đơn hàng.";
  } finally {
    cancellingId.value = null;
  }
}

async function handleSaveProfile() {
  actionError.value = "";
  actionSuccess.value = "";
  if (!profileName.value.trim()) {
    actionError.value = "Vui lòng nhập họ và tên.";
    return;
  }
  isSavingProfile.value = true;
  try {
    await updateCurrentUserProfile({
      name: profileName.value.trim(),
      phone: profilePhone.value.trim(),
      city: profileCity.value,
      address: profileAddress.value.trim(),
    });
    actionSuccess.value = "Đã cập nhật thông tin tài khoản.";
  } catch (error) {
    actionError.value =
      error instanceof Error ? error.message : "Không thể cập nhật tài khoản.";
  } finally {
    isSavingProfile.value = false;
  }
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-[1px]" />
      <DialogContent class="fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[min(95vw,840px)] -translate-x-1/2 -translate-y-1/2 flex-col border border-slate-200 bg-white shadow-2xl">
        <div class="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-7">
          <div>
            <p class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Tài khoản thành viên</p>
            <DialogTitle class="mt-1 text-xl font-black text-slate-900">
              Xin chào, {{ currentUser?.name || "Khách hàng" }}
            </DialogTitle>
            <DialogDescription class="mt-0.5 text-xs text-slate-500">
              {{ currentUser?.email }}
            </DialogDescription>
          </div>
          <DialogClose aria-label="Đóng bảng điều khiển tài khoản" class="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
            <X class="size-5" />
          </DialogClose>
        </div>

        <div class="grid grid-cols-3 gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-7">
          <div>
            <p class="text-[10px] font-bold uppercase text-slate-500">Đơn đã đặt</p>
            <p class="mt-0.5 text-lg font-black text-slate-900">{{ orders.length }}</p>
          </div>
          <div>
            <p class="text-[10px] font-bold uppercase text-slate-500">Trong giỏ hàng</p>
            <p class="mt-0.5 text-lg font-black text-slate-900">{{ cartCount }} sản phẩm</p>
          </div>
          <div>
            <p class="text-[10px] font-bold uppercase text-slate-500">Tổng chi tiêu</p>
            <p class="mt-0.5 text-base font-black text-[#e60000] sm:text-lg">{{ formatPrice(totalSpent) }}</p>
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 overflow-x-auto border-b border-slate-200 px-5 sm:px-7">
          <div class="flex shrink-0 gap-5">
            <button
              type="button"
              class="flex items-center gap-2 border-b-2 py-3 text-xs font-black uppercase tracking-wide transition"
              :class="activeTab === 'orders' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'"
              @click="activeTab = 'orders'"
            >
              <ClipboardList class="size-4" /> Đơn hàng ({{ orders.length }})
            </button>
            <button
              type="button"
              class="flex items-center gap-2 border-b-2 py-3 text-xs font-black uppercase tracking-wide transition"
              :class="activeTab === 'cart' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'"
              @click="activeTab = 'cart'"
            >
              <ShoppingBag class="size-4" /> Giỏ hàng ({{ cartCount }})
            </button>
            <button
              type="button"
              class="flex items-center gap-2 border-b-2 py-3 text-xs font-black uppercase tracking-wide transition"
              :class="activeTab === 'profile' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'"
              @click="activeTab = 'profile'"
            >
              <UserRound class="size-4" /> Hồ sơ cá nhân
            </button>
          </div>
          <button
            v-if="activeTab === 'orders'"
            type="button"
            class="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900"
            :disabled="isLoadingOrders"
            @click="loadUserOrders"
          >
            <RefreshCw class="size-3.5" :class="{ 'animate-spin': isLoadingOrders }" />
            <span class="hidden sm:inline">Làm mới</span>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          <p v-if="actionError" role="alert" class="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {{ actionError }}
          </p>
          <p v-if="actionSuccess" role="status" class="mb-4 flex items-center gap-2 border border-green-200 bg-green-50 px-4 py-3 text-xs font-semibold text-green-800">
            <CheckCircle2 class="size-4 shrink-0" /> {{ actionSuccess }}
          </p>

          <!-- Tab 1: Đơn hàng -->
          <div v-if="activeTab === 'orders'">
            <div v-if="isLoadingOrders" class="py-12 text-center text-sm text-slate-500">
              Đang tải lịch sử đơn hàng...
            </div>
            <div v-else-if="orders.length === 0" class="border border-slate-200 bg-slate-50 px-4 py-12 text-center">
              <ShoppingBag class="mx-auto size-8 text-slate-400" />
              <p class="mt-3 text-sm font-bold text-slate-800">Bạn chưa có đơn hàng nào</p>
              <p class="mt-1 text-xs text-slate-500">
                {{ cartCount > 0 ? `Bạn đang có ${cartCount} sản phẩm trong giỏ hàng chờ thanh toán.` : "Khám phá các mẫu giày thể thao mới nhất ngay hôm nay." }}
              </p>
              <div class="mt-4 flex justify-center gap-2">
                <Button v-if="cartCount > 0" type="button" size="sm" @click="activeTab = 'cart'">
                  Xem giỏ hàng ({{ cartCount }})
                </Button>
                <RouterLink to="/products" @click="open = false">
                  <Button variant="outline" size="sm">Mua sắm ngay</Button>
                </RouterLink>
              </div>
            </div>
            <div v-else class="space-y-4">
              <article v-for="order in orders" :key="order.id" class="border border-slate-200 bg-white p-4">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span class="text-sm font-black text-slate-900">
                      {{ order.orderCode || `Đơn #${order.id}` }}
                    </span>
                    <span class="ml-2 text-xs text-slate-500">{{ formatDate(order.createdAt) }}</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span
                      v-if="order.paymentStatus === 'paid'"
                      class="bg-emerald-50 px-2 py-0.5 text-[10px] font-black uppercase text-emerald-700"
                    >
                      Đã thanh toán
                    </span>
                    <span
                      class="px-2.5 py-0.5 text-[11px] font-bold"
                      :class="statusMeta[order.status]?.cls || 'bg-slate-100 text-slate-700'"
                    >
                      {{ statusMeta[order.status]?.label || order.status }}
                    </span>
                  </div>
                </div>

                <div class="mt-3 divide-y divide-slate-100">
                  <div
                    v-for="(item, idx) in order.items ?? []"
                    :key="`${order.id}-${item.productId}-${idx}`"
                    class="flex items-center gap-3 py-2.5"
                  >
                    <img v-if="item.image" :src="item.image" :alt="item.name" class="size-12 shrink-0 bg-slate-50 object-cover" />
                    <div v-else class="flex size-12 shrink-0 items-center justify-center bg-slate-100 text-slate-400">
                      <Package class="size-4" />
                    </div>
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-xs font-bold text-slate-900">{{ item.name }}</p>
                      <p class="mt-0.5 text-[11px] text-slate-500">
                        {{ item.colorName }} · {{ item.size?.us }} (EU {{ item.size?.eu }}) · SL: {{ item.quantity }}
                      </p>
                    </div>
                    <span class="whitespace-nowrap text-xs font-bold text-slate-800">
                      {{ formatPrice(item.salePrice * item.quantity) }}
                    </span>
                  </div>
                </div>

                <div class="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
                  <div class="text-slate-500">
                    <span>Giao tới: <strong class="text-slate-700">{{ order.shippingAddress }}</strong></span>
                  </div>
                  <div class="flex items-center gap-3">
                    <Button
                      v-if="order.status === 'pending'"
                      type="button"
                      variant="outline"
                      size="sm"
                      class="h-8 border-red-200 text-xs text-red-600 hover:bg-red-50"
                      :disabled="cancellingId === order.id"
                      @click="handleCancelOrder(order)"
                    >
                      {{ cancellingId === order.id ? "Đang hủy..." : "Hủy đơn" }}
                    </Button>
                    <p class="text-sm font-black text-[#e60000]">{{ formatPrice(order.total) }}</p>
                  </div>
                </div>
              </article>
            </div>
          </div>

          <!-- Tab 2: Giỏ hàng hiện tại của tài khoản -->
          <div v-else-if="activeTab === 'cart'">
            <div v-if="cartItems.length === 0" class="border border-slate-200 bg-slate-50 px-4 py-12 text-center">
              <ShoppingBag class="mx-auto size-8 text-slate-400" />
              <p class="mt-3 text-sm font-bold text-slate-800">Giỏ hàng của bạn đang trống</p>
              <RouterLink to="/products" class="mt-4 inline-flex" @click="open = false">
                <Button size="sm">Chọn giày ngay</Button>
              </RouterLink>
            </div>
            <div v-else>
              <div class="divide-y divide-slate-200 border border-slate-200 bg-white px-4">
                <div
                  v-for="item in cartItems"
                  :key="getCartItemKey(item)"
                  class="flex items-center gap-3 py-3.5"
                >
                  <img v-if="item.image" :src="item.image" :alt="item.name" class="size-14 shrink-0 bg-slate-50 object-cover" />
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-xs font-bold text-slate-900">{{ item.name }}</p>
                    <p class="mt-0.5 text-[11px] text-slate-500">
                      {{ item.colorName }} · {{ item.size.us }} (EU {{ item.size.eu }}) · SL: {{ item.quantity }}
                    </p>
                    <p class="mt-1 text-xs font-black text-[#e60000]">
                      {{ formatPrice(item.salePrice * item.quantity) }}
                    </p>
                  </div>
                  <button
                    type="button"
                    class="p-1.5 text-slate-400 hover:text-red-600"
                    aria-label="Xóa khỏi giỏ"
                    @click="removeCartItem(getCartItemKey(item))"
                  >
                    <Trash2 class="size-4" />
                  </button>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p class="text-[11px] font-bold uppercase text-slate-500">Tạm tính giỏ hàng</p>
                  <p class="text-lg font-black text-[#e60000]">{{ formatPrice(cartSubtotal) }}</p>
                </div>
                <RouterLink to="/cart" @click="open = false">
                  <Button>Đi tới thanh toán <ArrowRight class="size-4" /></Button>
                </RouterLink>
              </div>
            </div>
          </div>

          <!-- Tab 3: Hồ sơ cá nhân -->
          <form v-else class="grid max-w-lg gap-4 sm:grid-cols-2" @submit.prevent="handleSaveProfile">
            <label class="block text-xs font-bold uppercase tracking-wide text-slate-700">
              Họ và tên hiển thị
              <Input v-model="profileName" class="mt-1.5" required />
            </label>
            <label class="block text-xs font-bold uppercase tracking-wide text-slate-700">
              Email đăng nhập
              <Input :model-value="currentUser?.email || ''" class="mt-1.5 bg-slate-50 text-slate-500" disabled />
            </label>
            <label class="block text-xs font-bold uppercase tracking-wide text-slate-700">
              Số điện thoại mặc định
              <Input v-model="profilePhone" class="mt-1.5" placeholder="0901 234 567" />
            </label>
            <label class="block text-xs font-bold uppercase tracking-wide text-slate-700">
              Tỉnh / Thành phố
              <select v-model="profileCity" class="mt-1.5 h-10 w-full border border-slate-300 bg-white px-3 text-sm font-normal normal-case text-slate-900 outline-none focus:border-slate-900">
                <option v-for="city in cities" :key="city" :value="city">{{ city }}</option>
              </select>
            </label>
            <label class="block text-xs font-bold uppercase tracking-wide text-slate-700 sm:col-span-2">
              Địa chỉ nhận hàng mặc định
              <Input v-model="profileAddress" class="mt-1.5" placeholder="Số nhà, tên đường, phường/xã..." />
            </label>
            <div class="pt-1 sm:col-span-2">
              <Button type="submit" :disabled="isSavingProfile">
                {{ isSavingProfile ? "Đang lưu..." : "Lưu thông tin" }}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
