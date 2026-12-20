// Grey placeholder cards shown while products load. Same grid and card
// heights as the real ProductGrid, so nothing jumps when the cards arrive.
export default function ProductGridSkeleton({ count = 6 }) {
  const pulse = "bg-gray-200 animate-pulse motion-reduce:animate-none"
  return (
    <div className="grid grid-cols-2 gap-[5px] px-2" role="status" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className={`w-full rounded-[2px] ${pulse} ${i % 2 === 0 ? "h-[140px]" : "h-[168px]"}`} />
          <div className={`mt-[6px] h-[10px] w-[70%] rounded ${pulse}`} />
          <div className={`mt-[6px] h-[10px] w-[35%] rounded ${pulse}`} />
        </div>
      ))}
    </div>
  )
}