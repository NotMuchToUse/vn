import { computed, ref, watch } from "vue";
import { getCurrentUser } from "@/models/AuthModel.js";
import {
  clearCart,
  getCartItemKey,
  getCartItems,
  getCartTotal,
  removeCartItem,
  updateCartItemQuantity,
} from "@/models/CartModel.js";
import { createOrder } from "@/models/OrderModel.js";

const FREE_SHIPPING_THRESHOLD = 1500000;

const PROMO_CODES = {
  SUPERSPORTS10: {
    code: "SUPERSPORTS10",
    label: "Giảm 10% tối đa 300.000₫",
    computeDiscount: (subtotal) => Math.min(300000, Math.round(subtotal * 0.1)),
  },
  CHAOHE200: {
    code: "CHAOHE200",
    label: "Giảm 200.000₫ cho đơn từ 2.500.000₫",
    minOrder: 2500000,
    computeDiscount: () => 200000,
  },
  FREESHIP: {
    code: "FREESHIP",
    label: "Miễn phí vận chuyển tiêu chuẩn",
    freeShipping: true,
    computeDiscount: () => 0,
  },
};

export function useCartController() {
  const cartItems = getCartItems();
  const currentUser = getCurrentUser();

  const customerName = ref(currentUser.value?.name ?? "");
  const customerPhone = ref(currentUser.value?.phone ?? "");
  const shippingCity = ref(currentUser.value?.city ?? "TP. Hồ Chí Minh");
  const shippingAddress = ref(currentUser.value?.address ?? "");
  const orderNote = ref("");
  const shippingMethod = ref("standard");
  const paymentMethod = ref("cod");

  const promoInput = ref("");
  const appliedPromo = ref(null);
  const promoMessage = ref("");
  const promoError = ref("");

  const isCheckingOut = ref(false);
  const checkoutError = ref("");
  const completedOrder = ref(null);
  const paymentGatewayOpen = ref(false);

  watch(currentUser, (user) => {
    if (!user) return;
    if (user.name && !customerName.value) customerName.value = user.name;
    if (user.phone && !customerPhone.value) customerPhone.value = user.phone;
    if (user.city) shippingCity.value = user.city;
    if (user.address && !shippingAddress.value) shippingAddress.value = user.address;
  });

  const itemCount = computed(() =>
    cartItems.value.reduce((total, item) => total + item.quantity, 0),
  );
  const subtotal = computed(() => getCartTotal());

  const qualifiesFreeShipping = computed(
    () =>
      subtotal.value >= FREE_SHIPPING_THRESHOLD ||
      Boolean(appliedPromo.value?.freeShipping),
  );

  const amountToFreeShipping = computed(() =>
    Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal.value),
  );

  const shippingFee = computed(() => {
    if (subtotal.value === 0) return 0;
    if (shippingMethod.value === "express") {
      return subtotal.value >= 3000000 ? 0 : 60000;
    }
    return qualifiesFreeShipping.value ? 0 : 30000;
  });

  const discountAmount = computed(() => {
    if (!appliedPromo.value || subtotal.value === 0) return 0;
    if (
      appliedPromo.value.minOrder &&
      subtotal.value < appliedPromo.value.minOrder
    ) {
      return 0;
    }
    return appliedPromo.value.computeDiscount(subtotal.value);
  });

  const total = computed(() =>
    Math.max(0, subtotal.value + shippingFee.value - discountAmount.value),
  );

  function applyPromoCode() {
    promoError.value = "";
    promoMessage.value = "";
    const normalized = promoInput.value.trim().toUpperCase();
    if (!normalized) {
      promoError.value = "Vui lòng nhập mã ưu đãi.";
      return;
    }
    const promo = PROMO_CODES[normalized];
    if (!promo) {
      promoError.value = "Mã ưu đãi không hợp lệ hoặc đã hết hạn.";
      return;
    }
    if (promo.minOrder && subtotal.value < promo.minOrder) {
      promoError.value = `Mã ${promo.code} áp dụng cho đơn từ ${promo.minOrder.toLocaleString("vi-VN")}₫.`;
      return;
    }
    appliedPromo.value = promo;
    promoMessage.value = `Đã áp dụng mã ${promo.code}: ${promo.label}`;
  }

  function removePromoCode() {
    appliedPromo.value = null;
    promoInput.value = "";
    promoMessage.value = "";
    promoError.value = "";
  }

  function setQuantity(item, quantity) {
    checkoutError.value = "";
    try {
      updateCartItemQuantity(getCartItemKey(item), quantity);
    } catch (error) {
      checkoutError.value =
        error instanceof Error ? error.message : "Không thể cập nhật số lượng.";
    }
  }

  function removeItem(item) {
    removeCartItem(getCartItemKey(item));
  }

  function validateCheckoutForm() {
    checkoutError.value = "";

    if (!cartItems.value.length) {
      checkoutError.value = "Giỏ hàng đang trống.";
      return false;
    }
    if (!currentUser.value) {
      checkoutError.value = "Vui lòng đăng nhập tài khoản trước khi đặt hàng.";
      return false;
    }
    if (!customerName.value.trim()) {
      checkoutError.value = "Vui lòng nhập họ và tên người nhận.";
      return false;
    }
    const cleanPhone = customerPhone.value.replace(/\s+/g, "");
    if (!/^(0|\+84)[0-9]{9,10}$/.test(cleanPhone)) {
      checkoutError.value = "Vui lòng nhập số điện thoại hợp lệ (10 số, bắt đầu bằng 0).";
      return false;
    }
    if (!shippingAddress.value.trim()) {
      checkoutError.value = "Vui lòng nhập địa chỉ giao hàng chi tiết.";
      return false;
    }
    return true;
  }

  function initiateCheckout() {
    if (!validateCheckoutForm()) return;

    if (paymentMethod.value === "cod") {
      finalizeOrder({ paymentStatus: "unpaid" });
    } else {
      paymentGatewayOpen.value = true;
    }
  }

  async function finalizeOrder({ paymentStatus = "unpaid", transactionRef = "" } = {}) {
    if (!validateCheckoutForm()) return false;

    isCheckingOut.value = true;
    checkoutError.value = "";
    try {
      const fullAddress = `${shippingAddress.value.trim()}, ${shippingCity.value}`;
      const created = await createOrder({
        items: cartItems.value.map((item) => ({ ...item })),
        subtotal: subtotal.value,
        shippingFee: shippingFee.value,
        discountAmount: discountAmount.value,
        voucherCode: appliedPromo.value?.code ?? "",
        total: total.value,
        customerName: customerName.value.trim(),
        customerPhone: customerPhone.value.trim(),
        shippingAddress: fullAddress,
        shippingMethod: shippingMethod.value,
        paymentMethod: paymentMethod.value,
        paymentStatus,
        transactionRef,
        note: orderNote.value.trim(),
        userId: currentUser.value.id,
      });

      clearCart();
      paymentGatewayOpen.value = false;
      completedOrder.value = created;
      orderNote.value = "";
      appliedPromo.value = null;
      promoInput.value = "";
      promoMessage.value = "";
      return true;
    } catch (error) {
      paymentGatewayOpen.value = false;
      checkoutError.value =
        error instanceof Error ? error.message : "Không thể tạo đơn hàng.";
      return false;
    } finally {
      isCheckingOut.value = false;
    }
  }

  return {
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
  };
}
