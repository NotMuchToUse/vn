import { ref, watch } from "vue";
import { getCurrentUser } from "@/models/AuthModel.js";

const GUEST_STORAGE_KEY = "supersports-cart-guest";
const LEGACY_STORAGE_KEY = "supersports-cart";

function getStorageKeyForUser(user) {
  return user?.id ? `supersports-cart-user-${user.id}` : GUEST_STORAGE_KEY;
}

function readCartFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getCartItemKey(item) {
  return `${item.productId}:${item.colorCode}:${item.size.us}:${item.size.eu}`;
}

function mergeCartLists(baseItems, incomingItems) {
  const merged = baseItems.map((item) => ({ ...item }));
  for (const incoming of incomingItems) {
    const key = getCartItemKey(incoming);
    const existing = merged.find((item) => getCartItemKey(item) === key);
    if (existing) {
      const maxStock = Math.max(existing.stock || 0, incoming.stock || 0);
      existing.stock = maxStock;
      existing.quantity = Math.min(
        maxStock > 0 ? maxStock : existing.quantity + incoming.quantity,
        existing.quantity + incoming.quantity,
      );
    } else {
      merged.push({ ...incoming });
    }
  }
  return merged;
}

const currentUser = getCurrentUser();

// Migrate legacy shared key if present
const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
if (legacyRaw) {
  const targetKey = getStorageKeyForUser(currentUser.value);
  const existing = readCartFromStorage(targetKey);
  const legacyItems = readCartFromStorage(LEGACY_STORAGE_KEY);
  localStorage.setItem(targetKey, JSON.stringify(mergeCartLists(existing, legacyItems)));
  localStorage.removeItem(LEGACY_STORAGE_KEY);
}

const cartItems = ref(readCartFromStorage(getStorageKeyForUser(currentUser.value)));

watch(
  currentUser,
  (nextUser, prevUser) => {
    if (!prevUser && nextUser) {
      const guestItems = readCartFromStorage(GUEST_STORAGE_KEY);
      const userKey = getStorageKeyForUser(nextUser);
      const userItems = readCartFromStorage(userKey);
      const merged = mergeCartLists(userItems, guestItems);
      localStorage.removeItem(GUEST_STORAGE_KEY);
      localStorage.setItem(userKey, JSON.stringify(merged));
      cartItems.value = merged;
      return;
    }

    if (prevUser && !nextUser) {
      cartItems.value = readCartFromStorage(GUEST_STORAGE_KEY);
      return;
    }

    if (prevUser && nextUser && prevUser.id !== nextUser.id) {
      cartItems.value = readCartFromStorage(getStorageKeyForUser(nextUser));
    }
  },
  { flush: "sync" },
);

watch(
  cartItems,
  (items) => {
    localStorage.setItem(
      getStorageKeyForUser(currentUser.value),
      JSON.stringify(items),
    );
  },
  { deep: true },
);

export function getCartItems() {
  return cartItems;
}

export function getCartItemCount() {
  return cartItems.value.reduce((total, item) => total + item.quantity, 0);
}

export function getCartTotal() {
  return cartItems.value.reduce(
    (total, item) => total + item.salePrice * item.quantity,
    0,
  );
}

export function addToCart(product, color, size, quantity = 1) {
  const requestedQuantity = Number(quantity);

  if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1) {
    throw new Error("Số lượng sản phẩm không hợp lệ.");
  }
  if (!size || size.stock < requestedQuantity) {
    throw new Error("Số lượng vượt quá tồn kho của màu sắc và kích cỡ đã chọn.");
  }

  const item = {
    productId: product.id,
    sku: product.sku,
    name: product.name,
    brandName: product.brandName,
    salePrice: product.salePrice,
    colorName: color.colorName,
    colorCode: color.colorCode,
    image: color.images?.[0] ?? "",
    size: { us: size.us, eu: size.eu, cm: size.cm },
    stock: size.stock,
    quantity: requestedQuantity,
  };
  const key = getCartItemKey(item);
  const existingItem = cartItems.value.find(
    (cartItem) => getCartItemKey(cartItem) === key,
  );

  if (existingItem) {
    existingItem.stock = size.stock;
    if (existingItem.quantity + requestedQuantity > size.stock) {
      throw new Error(`Bạn đã có ${existingItem.quantity} đôi trong giỏ. Tồn kho tối đa là ${size.stock}.`);
    }
    existingItem.quantity += requestedQuantity;
    return;
  }

  cartItems.value.push(item);
}

export function updateCartItemQuantity(key, quantity) {
  const requestedQuantity = Number(quantity);
  const item = cartItems.value.find(
    (cartItem) => getCartItemKey(cartItem) === key,
  );

  if (!item) {
    throw new Error("Không tìm thấy sản phẩm trong giỏ hàng.");
  }
  if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1) {
    throw new Error("Số lượng sản phẩm không hợp lệ.");
  }
  if (requestedQuantity > item.stock) {
    throw new Error("Số lượng vượt quá tồn kho.");
  }

  item.quantity = requestedQuantity;
}

export function removeCartItem(key) {
  cartItems.value = cartItems.value.filter(
    (cartItem) => getCartItemKey(cartItem) !== key,
  );
}

export function clearCart() {
  cartItems.value = [];
}
