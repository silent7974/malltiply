"use client";

import React, { useState, useEffect } from "react"
import { useGetProductBySlugQuery } from "@/redux/services/productApi"
import { useMeQuery } from "@/redux/services/authApi"
import { ChevronRight, X } from "lucide-react"
import Link from "next/link"
import { ShoppingCart } from "lucide-react"
import { useSelector } from "react-redux"
import AddToCartButton from "@/app/components/AddToCartButton";
import ProductDetailsSkeleton from "@/app/components/ProductDetailsSkeleton";
import ProductImageCarousel from "@/app/components/ProductImageCarousel";
import AnimatedPrice from "@/app/components/AnimatedPrice";
import BuyWithConfidence from "@/app/components/BuyWithConfidence";
import AreaPickerSheet from "@/app/components/AreaPickerSheet";
import CartBadge from "@/app/components/CartBadge";
import useProductVariants from "@/lib/hooks/useProductVariants";
import { useParams } from "next/navigation";
import InfoModal from "@/app/components/InfoModal";
import colorMap from "@/lib/data/colorMap";
import { motion, useReducedMotion } from "framer-motion"

// The area a buyer picked on a product page, only used to show a delivery price early.
// Checkout still asks for the real address and the server decides the real fee.
const AREA_KEY = "malltiply_area"

export default function ProductDetailsPage() {
  const params = useParams();
  const slug = params.slug;
  const { data: product, isLoading, isError } = useGetProductBySlugQuery(slug);
  const reduce = useReducedMotion();

  // STATE
  // Colour, size, quantity, price and stock all come from one hook (shared with the cart sheet)
  const v = useProductVariants(product);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modal, setModal] = useState(null);

  // Full-screen image viewer with blurred background
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  // Early delivery price: which area, and the picker sheet
  const { data: me } = useMeQuery();
  const user = me?.user;
  const [chosenArea, setChosenArea] = useState(null);
  const [savedGuestArea, setSavedGuestArea] = useState(null);
  const [areaOpen, setAreaOpen] = useState(false);

  const totalQuantity = useSelector(state => state.cart.totalQuantity)

  const [showStickyHeader, setShowStickyHeader] = useState(false)

  useEffect(() => {
    const navbar = document.querySelector("nav")
    if (!navbar) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyHeader(!entry.isIntersecting)
      },
      { threshold: 0 }
    )

    observer.observe(navbar)
    return () => observer.disconnect()
  }, [])

  // Read the area from this phone (never needed to render, so only after load)
  useEffect(() => {
    try {
      setChosenArea(localStorage.getItem(AREA_KEY) || null)
      const guest = JSON.parse(localStorage.getItem("guestInfo") || "null")
      setSavedGuestArea(guest?.address?.district || null)
    } catch {
      // private mode: no saved area, the buyer can still choose one
    }
  }, [])

  const buyerArea = chosenArea || user?.address?.district || savedGuestArea || null

  const handleAreaSelect = (label) => {
    setChosenArea(label)
    try { localStorage.setItem(AREA_KEY, label) } catch {}
  }

  // Scroll lock: the page owns it, for both overlays
  useEffect(() => {
    const lock = isViewerOpen || areaOpen
    document.body.style.overflow = lock ? "hidden" : "";
    document.documentElement.style.overflow = lock ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [isViewerOpen, areaOpen]);

  const images = product?.images || [];

  // HANDLERS
  const handleQuantityChange = (type) => {
    if (type === "plus" && v.quantity < v.stock) {
      v.setQuantity(v.quantity + 1);
    } else if (type === "minus" && v.quantity > 1) {
      v.setQuantity(v.quantity - 1);
    }
  };

  const handleColorSelect = (color) => {
    v.selectColor(color);
    const matchIdx = v.imageIndexForColor(color);
    if (matchIdx !== -1) setCurrentIndex(matchIdx);
  };

  if (isLoading) return <ProductDetailsSkeleton />
  if (isError || !product) return <p className="flex items-center justify-center mt-70">Product not found</p>;

  const formatPrice = (price) => new Intl.NumberFormat("en-NG").format(price || 0);
  const isOutOfStock = v.isOutOfStock;
  const almostGone = v.stock > 0 && v.stock <= 3;

  // Pickup is only promised when the product API says this seller keeps stock at the pickup point
  const pickupAvailable = product?.sellerId?.pickupEnabled === true;

  return (
    <motion.div
      className="w-full"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >

      {/* Sticky mini header */}
      <div
        className={`fixed top-0 left-0 w-full z-40 bg-white border-b border-black/10 px-4 transition-transform duration-300 ${
          showStickyHeader ? "translate-y-0" : "-translate-y-full"
        }`}
        style={{ height: "48px" }}
      >
        <div className="flex items-center justify-between h-full">
          <p className="text-[16px] font-inter font-semibold text-black truncate max-w-[70%]">
            {product?.sellerId?.brandName || "Brand"}
          </p>
          <Link href="/cart" className="relative">
            <ShoppingCart size={24} className="text-black" />
            <CartBadge count={totalQuantity} />
          </Link>
        </div>
      </div>

      {/* Image Carousel — tap to open full viewer */}
      <ProductImageCarousel
        images={images}
        index={currentIndex}
        onIndexChange={setCurrentIndex}
        onImageClick={() => setIsViewerOpen(true)}
        hint
        className="relative py-4 overflow-hidden"
        dotsClassName="bottom-6"
      />

      {/* Product Info */}
      <div className="px-4">

        <p className="text-[12px] font-inter font-medium text-black/50 uppercase tracking-widest">
          {product?.sellerId?.brandName || "Brand"}
        </p>
        <div className="flex flex-col gap-[16px]">
          <p className="text-[16px] font-inter font-semibold text-black leading-snug">
            {product.productName}
          </p>
          <p className="text-[14px] font-inter text-black leading-snug">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-3">
            <AnimatedPrice
              value={v.price}
              className="text-[16px] font-inter font-semibold text-black"
            />
          </div>
        </div>

        {v.colors.length > 0 && (
        <div className="mt-4">
          <h3 className="font-[Montserrat] font-semibold text-[16px] text-black mb-3">Color</h3>
          <div className="flex flex-wrap gap-4">
            {v.colors.map((color) => {
              const isSelected = v.color?.toLowerCase() === color.toLowerCase()
              return (
                <div key={color} className="flex flex-col items-center gap-2 cursor-pointer"
                    onClick={() => handleColorSelect(color)}>
                  <div style={{
                    width: "28px", height: "28px", borderRadius: "50%",
                    border: isSelected ? "1.5px solid black" : "1.5px solid transparent",
                    padding: "2.5px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <div style={{
                      backgroundColor: colorMap[color.toLowerCase()] || color,
                      width: "100%", height: "100%", borderRadius: "50%",
                    }} />
                  </div>
                  <span className="text-[12px] font-[Inter] text-black">{color}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

        {/* Sizes: sold-out ones are crossed out and cannot be picked */}
        {v.sizeOptions.length > 0 && (
          <div className="mt-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-[Montserrat] font-semibold text-[16px] text-black">
                {v.sizeLabel}
              </h3>
            </div>
            <div className="flex flex-wrap gap-3">
              {v.sizeOptions.map(({ value, soldOut }) => (
                <motion.button
                  key={value}
                  disabled={soldOut}
                  title={soldOut ? "Sold out" : undefined}
                  whileTap={soldOut ? undefined : { scale: 0.95 }}
                  onClick={() => v.selectSize(value)}
                  className={`px-4 py-1 rounded-[24px] border text-[14px] font-inter font-medium
                    ${soldOut
                      ? "border-black/15 border-[0.5px] text-black/30 line-through cursor-not-allowed"
                      : v.size === value
                      ? "border-black border-[1px]"
                      : "border-black/50 border-[0.5px]"}`}
                >
                  {value}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mt-4">
          <div className="flex gap-3 items-center">
            <p className="text-[16px] font-medium font-inter text-black">Qty</p>
            <div className="w-[80px] h-[24px] flex border border-black/30 rounded-[4px] overflow-hidden">
              <button
                onClick={() => handleQuantityChange("minus")}
                className="w-[24px] h-full bg-[#EEEEEE] flex items-center justify-center"
              >
                <span className="text-[16px] font-medium text-black/50">-</span>
              </button>
              <div className="flex-1 h-full flex items-center justify-center">
                <span className="text-[14px] font-medium text-black">{v.quantity}</span>
              </div>
              <button
                onClick={() => handleQuantityChange("plus")}
                className="w-[24px] h-full bg-[#EEEEEE] flex items-center justify-center"
              >
                <span className="text-[16px] font-medium text-black/50">+</span>
              </button>
            </div>
          </div>
          {isOutOfStock ? (
            <span className="text-[12px] font-inter font-semibold text-red-500">
              Out of stock
            </span>
          ) : almostGone ? (
            // Real stock number: only shown when 3 or fewer are left
            <motion.span
              key={v.stock}
              initial={reduce ? false : { scale: 1.12 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 16 }}
              className="text-[12px] font-inter font-semibold text-[#B45309]"
            >
              Only {v.stock} left
            </motion.span>
          ) : (
            <p className="text-[12px] font-inter text-black/50">{v.stock} available</p>
          )}
        </div>
      </div>

      <div className="mt-4 w-full h-[4px] bg-[#EEEEEE]" />

        <div className="px-4 mt-4">
          <button
            onClick={() => setModal("shipping")}
            className="flex items-center justify-between w-full"
          >
            <div className="flex items-center gap-2">
              <img src="/truck-green.svg" alt="Delivery Icon" className="w-4 h-4" />
              <span className="text-[14px] font-inter font-normal text-[#005770]">
                Abuja orders arrive within 24 hours
              </span>
            </div>
            <ChevronRight size={13} color="#005770" />
          </button>

          <p className="mt-[22px] text-[14px] font-inter font-medium text-black">
            Courier company:{" "}
            <span className="font-normal text-black/50">Bolt</span>
          </p>
        </div>

        <div className="mt-4 w-full h-[4px] bg-[#EEEEEE]" />

      {/* Buy with confidence: early delivery price, payment, pickup (only when real) */}
      <BuyWithConfidence
        area={buyerArea}
        onChooseArea={() => setAreaOpen(true)}
        pickupAvailable={pickupAvailable}
      />

      {/* Space so the fixed Add to cart bar never covers the last row */}
      <div className="h-[88px]" />

      {/* ADD TO CART SECTION — z-index bumped so it stays above the full-screen viewer */}
      <AddToCartButton
        product={product}
        Originalprice={v.price}
        selectedColor={v.color}
        selectedSize={v.size}
        selectedQuantity={v.quantity}
        onQuantitySync={v.setQuantity}
        displaySku={v.sku}
        displayQuantity={v.stock}
        isOutOfStock={isOutOfStock}
      />

      {modal === "shipping" && (
        <InfoModal title="Delivery info" onClose={() => setModal(null)}>
          <p className="text-[13px] font-inter text-black mb-3">
            Malltiply currently delivers within Abuja.
          </p>
          <p className="text-[13px] font-inter text-black mb-3">
            Delivery is typically within 24 hours for Abuja orders. Processing time may vary slightly depending on the seller.
          </p>
          <p className="text-[13px] font-inter text-black">
            You can track your order until it reaches your destination.
          </p>
        </InfoModal>
      )}

      {/* Area picker for the early delivery price. z-[1100] keeps it above the Add to cart bar (z-[1000]). */}
      <div className="relative z-[1100]">
        <AreaPickerSheet
          open={areaOpen}
          selected={buyerArea}
          onSelect={handleAreaSelect}
          onClose={() => setAreaOpen(false)}
        />
      </div>

      {/* Full-screen image viewer with blurred backdrop */}
      {isViewerOpen && (
        <div 
          className="fixed inset-0 z-[900] bg-black/85 backdrop-blur-xl flex flex-col"
          onClick={() => setIsViewerOpen(false)}
        >
          {/* Close button */}
          <div className="flex justify-end p-4">
            <button
              onClick={() => setIsViewerOpen(false)}
              className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center"
            >
              <X size={20} color="#ffffff" />
            </button>
          </div>

          {/* Same carousel, same index: stays in sync with the inline one */}
          <div
            className="relative flex-1 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <ProductImageCarousel
              images={images}
              index={currentIndex}
              onIndexChange={setCurrentIndex}
              className="relative h-full overflow-hidden"
              imageClassName="w-full h-full object-contain flex-shrink-0"
              dotsClassName="bottom-4"
              inactiveDot="rgba(255,255,255,0.4)"
            />
          </div>

          {/* Spacer so the fixed AddToCartButton bar doesn't cover the last bit of image */}
          <div className="h-[64px]" />
        </div>
      )}

    </motion.div>
  );
}