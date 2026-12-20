// Grey placeholder shown while a product loads. Same layout and heights as the real
// product page, so nothing jumps when the content arrives.
export default function ProductDetailsSkeleton() {
  const pulse = "bg-gray-200 animate-pulse motion-reduce:animate-none";
  return (
    <div className="w-full" role="status" aria-label="Loading product">
      {/* Image */}
      <div className="py-4">
        <div className={`w-full h-[416px] ${pulse}`} />
      </div>

      <div className="px-4">
        {/* Brand, name, description */}
        <div className={`h-[12px] w-[30%] rounded ${pulse}`} />
        <div className={`mt-[12px] h-[16px] w-[75%] rounded ${pulse}`} />
        <div className={`mt-[16px] h-[12px] w-full rounded ${pulse}`} />
        <div className={`mt-[8px] h-[12px] w-[92%] rounded ${pulse}`} />
        <div className={`mt-[8px] h-[12px] w-[60%] rounded ${pulse}`} />

        {/* Price */}
        <div className={`mt-[20px] h-[18px] w-[28%] rounded ${pulse}`} />

        {/* Colours */}
        <div className={`mt-[20px] h-[14px] w-[16%] rounded ${pulse}`} />
        <div className="mt-[12px] flex gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`h-[28px] w-[28px] rounded-full ${pulse}`} />
          ))}
        </div>

        {/* Sizes */}
        <div className={`mt-[20px] h-[14px] w-[12%] rounded ${pulse}`} />
        <div className="mt-[12px] flex gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`h-[32px] w-[52px] rounded-[24px] ${pulse}`} />
          ))}
        </div>

        {/* Quantity */}
        <div className="mt-[20px] flex justify-between items-center">
          <div className={`h-[24px] w-[120px] rounded ${pulse}`} />
          <div className={`h-[12px] w-[80px] rounded ${pulse}`} />
        </div>
      </div>

      <div className="mt-4 w-full h-[4px] bg-[#EEEEEE]" />

      {/* Delivery and confidence rows */}
      <div className="px-4 mt-4 flex flex-col gap-[16px]">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-[12px]">
            <div className={`h-[24px] w-[24px] rounded-full ${pulse}`} />
            <div className="flex-1">
              <div className={`h-[12px] w-[60%] rounded ${pulse}`} />
              <div className={`mt-[6px] h-[10px] w-[85%] rounded ${pulse}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Bottom bar, where the Add to cart button will be */}
      <div className="fixed bottom-0 left-0 w-full h-[64px] bg-white border-t border-black/10 flex items-center justify-center z-40">
        <div className={`h-[48px] w-[90%] max-w-[400px] rounded-[44px] ${pulse}`} />
      </div>
    </div>
  );
}