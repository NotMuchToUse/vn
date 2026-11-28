import { ref, watch } from "vue";

const STORAGE_KEY = "supersports-cart";
const storedCart = localStorage.getItem(STORAGE_KEY);
const cartItems = ref(storedCart ? JSON.parse(storedCart) : []);

watch(
  cartItems,
  (items) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  },
  { deep: true },
);

function getCartItemKey(item) {
  return `${item.productId}:${item.colorCode}:${item.size.us}:${item.size.eu}`;
}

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
    throw new Error("Số lượng vượt quá tồn kho của kích cỡ đã chọn.");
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
    if (existingItem.quantity + requestedQuantity > size.stock) {
      throw new Error("Số lượng trong giỏ vượt quá tồn kho.");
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
