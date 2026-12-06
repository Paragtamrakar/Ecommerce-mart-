// yeh code cart ko manage karega , duplicate item add ni karega and so on. 

// Cart manage karta hai: duplicate line nahi banata, same item dobara add karne pe quantity badhata hai.

const CART_KEY = "cart";
const MAX_QTY = 10;

const readCart = () => {
  try {
    const d = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(d) ? d : [];
  } catch {
    return [];
  }
};

const writeCart = (items) => {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cartUpdated"));
};

// Unique key = product id + variant id.
// Akele variant id ("v1") pe match nahi kar sakte, wo har product me repeat hota hai.
const lineKey = (product, variant) => `${product.id}__${variant.id}`;

export const addToCart = (product, variant) => {
  if (!product?.id || !variant?.id) {
    console.error("addToCart: product.id ya variant.id missing", product, variant);
    return;
  }

  const key = lineKey(product, variant);
  const cart = readCart();
  const existing = cart.find((i) => i._id === key);

  // Stock se zyada order na ho
  const maxQty = Math.min(
    MAX_QTY,
    Number.isFinite(variant.stock) ? variant.stock : MAX_QTY
  );

  if (existing) {
    if (existing.quantity >= maxQty) return;
    writeCart(
      cart.map((i) => (i._id === key ? { ...i, quantity: i.quantity + 1 } : i))
    );
    return;
  }

  writeCart([
    ...cart,
    {
      _id: key, // cart line ki unique key (CartModal isi se match karta hai)
      productId: product.id,
      variantId: variant.id,
      slug: product.slug ?? null,
      name: product.name,
      image: product.images?.[0] ?? null,
      label: variant.label ?? "",
      variant: variant.label ?? "",
      category: product.category?.slug ?? null,
      price: variant.price,
      mrp:
        typeof variant.mrp === "number" && variant.mrp > variant.price
          ? variant.mrp
          : variant.price,
      maxQty,
      quantity: 1,
    },
  ]);
};

export const decreaseItem = (product, variant) => {
  if (!product?.id || !variant?.id) return;
  const key = lineKey(product, variant);
  writeCart(
    readCart()
      .map((i) => (i._id === key ? { ...i, quantity: i.quantity - 1 } : i))
      .filter((i) => i.quantity > 0)
  );
};