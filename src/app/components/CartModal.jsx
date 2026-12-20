"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { closeCart, clearModalProduct } from "@/redux/slices/cartSlice";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import AddToCartButton from "./AddToCartButton";
import ProductImageCarousel from "./ProductImageCarousel";
import AnimatedPrice from "./AnimatedPrice";
import useProductVariants from "@/lib/hooks/useProductVariants";
import colorMap from "@/lib/data/colorMap";

// A small product page in a bottom sheet: swipe the photos, pick a colour and size,
// see the real price and stock, add to cart. Colour, size, price and stock all come
// from useProductVariants (the same hook the product page uses).
export default function CartModal({ product: propProduct }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const reduce = useReducedMotion();
  const { isCartOpen, modalProduct } = useSelector((state) => state.cart);

  // Cache so the sheet has data during the exit animation
  const [cachedProduct, setCachedProduct] = useState(null);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    const lock = isCartOpen;
    document.body.style.overflow = lock ? "hidden" : "";
    document.documentElement.style.overflow = lock ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [isCartOpen]);

  useEffect(() => {
    if (modalProduct) setCachedProduct(modalProduct);
  }, [modalProduct]);

  const product = propProduct || modalProduct || cachedProduct;
  const v = useProductVariants(product);
  const images = product?.images || [];

  // Start on the photo that matches the default colour, each time a product opens
  useEffect(() => {
    if (!product?._id) return;
    setImageIndex(Math.max(0, v.imageIndexForColor(v.color)));
  }, [product?._id]);

  const handleColorClick = (color) => {
    v.selectColor(color);
    const match = v.imageIndexForColor(color);
    if (match !== -1) setImageIndex(match);
  };

  const handleExitComplete = () => {
    if (!isCartOpen) {
      setCachedProduct(null);
      dispatch(clearModalProduct());
    }
  };

  const rise = (i) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.3, ease: "easeOut", delay: 0.12 + i * 0.06 },
        };

  const almostGone = v.stock > 0 && v.stock <= 3;

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {isCartOpen && product && (
        <>
          <motion.div
            key="cart-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            onClick={() => dispatch(closeCart())}
            className="fixed inset-0 bg-black/30 z-50"
          />

          <motion.div
            key="cart-modal-sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[16px] z-[55] max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="relative shrink-0 bg-[#F8F9FA] border-b border-black/10 flex items-center justify-center px-4 h-[56px] rounded-t-[16px]">
              <h2 className="text-[16px] font-inter font-medium text-black">Select options</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => dispatch(closeCart())}
                className="absolute right-3 w-[32px] h-[32px] rounded-full flex items-center justify-center"
              >
                <X size={18} className="text-black/60" />
              </button>
            </div>

            {/* Scrolling content */}
            <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
              {/* Swipeable photos */}
              <ProductImageCarousel
                images={images}
                index={imageIndex}
                onIndexChange={setImageIndex}
                className="relative overflow-hidden"
                imageClassName="w-full h-[280px] object-cover flex-shrink-0 bg-[#f8f9fa]"
                dotsClassName="bottom-3"
              />

              <div className="px-4 pt-4 pb-5">
                {/* Name, price, stock */}
                <motion.div {...rise(0)}>
                  {product?.sellerId?.brandName && (
                    <p className="text-[11px] font-inter font-medium text-black/50 uppercase tracking-widest">
                      {product.sellerId.brandName}
                    </p>
                  )}
                  <h3 className="text-[15px] font-inter font-semibold text-black leading-snug line-clamp-2 mt-[2px]">
                    {product.productName}
                  </h3>
                  <div className="flex items-center justify-between mt-[6px]">
                    <AnimatedPrice
                      value={v.price}
                      className="text-[18px] font-inter font-semibold text-black"
                    />
                    {v.isOutOfStock ? (
                      <span className="text-[12px] font-inter font-semibold text-red-500">Sold out</span>
                    ) : almostGone ? (
                      <motion.span
                        key={v.stock}
                        initial={reduce ? false : { scale: 1.12 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 400, damping: 16 }}
                        className="text-[12px] font-inter font-semibold text-[#B45309]"
                      >
                        Only {v.stock} left
                      </motion.span>
                    ) : null}
                  </div>
                </motion.div>

                {/* Colour */}
                {v.colors.length > 0 && (
                  <motion.div {...rise(1)} className="mt-5">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-montserrat font-semibold text-[13px] text-black">Color</h4>
                      {v.color && (
                        <span className="text-[12px] font-inter text-black/70 capitalize font-medium">
                          {v.color}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-4">
                      {v.colors.map((color) => {
                        const isSelected = v.color?.toLowerCase() === color.toLowerCase();
                        const lower = color.toLowerCase();
                        const isLight = lower === "white" || lower === "off white" || lower === "cream";
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => handleColorClick(color)}
                            className="flex flex-col items-center gap-1.5 cursor-pointer"
                            title={color}
                          >
                            <div
                              style={{
                                width: "28px", height: "28px", borderRadius: "50%",
                                border: isSelected ? "1.5px solid black" : "1.5px solid transparent",
                                padding: "2.5px",
                                display: "flex", alignItems: "center", justifyContent: "center",
                              }}
                            >
                              <div
                                style={{
                                  backgroundColor: colorMap[lower] || lower,
                                  width: "100%", height: "100%", borderRadius: "50%",
                                  boxShadow: isLight ? "inset 0 0 0 1px rgba(0,0,0,0.15)" : "none",
                                }}
                              />
                            </div>
                            <span
                              className={`text-[12px] font-inter capitalize max-w-[65px] text-center leading-tight truncate ${
                                isSelected ? "text-black font-semibold" : "text-black/60 font-medium"
                              }`}
                            >
                              {color}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* Size: sold-out sizes are crossed out and cannot be picked */}
                {v.sizeOptions.length > 0 && (
                  <motion.div {...rise(2)} className="mt-5">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-montserrat font-semibold text-[13px] text-black">{v.sizeLabel}</h4>
                      {v.size && (
                        <span className="text-[12px] font-inter text-black/70 font-medium">{v.size}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {v.sizeOptions.map(({ value, soldOut }) => {
                        const isSelected = v.size === value;
                        return (
                          <motion.button
                            key={value}
                            type="button"
                            disabled={soldOut}
                            title={soldOut ? "Sold out" : undefined}
                            whileTap={soldOut ? undefined : { scale: 0.95 }}
                            onClick={() => v.selectSize(value)}
                            className={`px-4 py-1.5 rounded-[24px] border text-[14px] font-inter font-medium transition ${
                              soldOut
                                ? "border-black/15 border-[0.5px] text-black/30 line-through cursor-not-allowed"
                                : isSelected
                                ? "border-black border-[1px] text-black"
                                : "border-black/50 border-[0.5px] text-black/80"
                            }`}
                          >
                            {value}
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* View Full Details */}
                <button
                  type="button"
                  onClick={() => {
                    dispatch(closeCart());
                    if (product.slug) router.push(`/product/${product.slug}`);
                  }}
                  className="w-full mt-6 text-[13px] font-inter font-medium text-black/60 hover:text-black transition cursor-pointer"
                >
                  View Full Details →
                </button>
              </div>
            </div>

            {/* Room for the fixed Add to cart bar (it is fixed at the bottom of the screen) */}
            <div className="shrink-0 h-[64px]" />

            <AddToCartButton
              product={product}
              Originalprice={v.price}
              displayPrice={v.price}
              selectedColor={v.color}
              selectedSize={v.size}
              selectedQuantity={v.quantity}
              onQuantitySync={v.setQuantity}
              displaySku={v.sku}
              displayQuantity={v.stock}
              isOutOfStock={v.isOutOfStock}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}