import { computed, ref } from "vue";
import { getCurrentUser } from "@/models/AuthModel.js";
import {
  clearCart,
  getCartItems,
  getCartTotal,
  removeCartItem,
  updateCartItemQuantity,
} from "@/models/CartModel.js";
import { createOrder } from "@/models/OrderModel.js";

function getItemKey(item) {
  return `${item.productId}:${item.colorCode}:${item.size.us}:${item.size.eu}`;
}

export function useCartController() {
  const cartItems = getCartItems();
  const currentUser = getCurrentUser();
  const shippingAddress = ref("");
  const isCheckingOut = ref(false);
  const checkoutError = ref("");
  const orderCreated = ref(false);

  const itemCount = computed(() =>
    cartItems.value.reduce((total, item) => total + item.quantity, 0),
  );
  const total = computed(() => getCartTotal());

  function setQuantity(item, quantity) {
    updateCartItemQuantity(getItemKey(item), quantity);
  }

  function removeItem(item) {
    removeCartItem(getItemKey(item));
  }

  async function checkout() {
    checkoutError.value = "";
    orderCreated.value = false;

    if (!cartItems.value.length) {
      checkoutError.value = "Giỏ hàng đang trống.";
      return false;
    }
    if (!currentUser.value) {
      checkoutError.value = "Vui lòng đăng nhập trước khi đặt hàng.";
      return false;
    }
    if (!shippingAddress.value.trim()) {
      checkoutError.value = "Vui lòng nhập địa chỉ giao hàng.";
      return false;
    }

    isCheckingOut.value = true;
    try {
      await createOrder({
        items: cartItems.value.map((item) => ({ ...item })),
        total: total.value,
        shippingAddress: shippingAddress.value.trim(),
        userId: currentUser.value.id,
      });
      clearCart();
      orderCreated.value = true;
      shippingAddress.value = "";
      return true;
    } catch (error) {
      checkoutError.value =
        error instanceof Error ? error.message : "Không thể tạo đơn hàng.";
      return false;
    } finally {
      isCheckingOut.value = false;
    }
  }

  return {
    cartItems,
    checkout,
    checkoutError,
    isCheckingOut,
    itemCount,
    orderCreated,
    removeItem,
    setQuantity,
    shippingAddress,
    total,
  };
}
