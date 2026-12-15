import Image from 'next/image'
import styles from '../page.module.css'

// Placeholder: the Malltiply logo on an iPhone 18 Pro style frame.
export default function ShopPreview() {
  return (
    <div
      className={`${styles.phone} relative mx-auto w-[200px] aspect-[9/19.3] rounded-[38px] border-[3px] border-[#8d9499] bg-[#101010] p-[5px]`}
    >
      {/* side buttons */}
      <span className="absolute -left-[5px] top-[84px] h-[34px] w-[2px] rounded-l bg-[#8d9499]" />
      <span className="absolute -left-[5px] top-[126px] h-[34px] w-[2px] rounded-l bg-[#8d9499]" />
      <span className="absolute -right-[5px] top-[108px] h-[52px] w-[2px] rounded-r bg-[#8d9499]" />

      <div className="relative flex h-full flex-col items-center justify-center rounded-[30px] bg-[#F5F4F0]">
        <span className="absolute left-1/2 top-[9px] h-[17px] w-[42px] -translate-x-1/2 rounded-full bg-[#101010]" />
        <Image src="/malltiply-shop-placeholder.png" alt="Malltiply logo" width={160} height={160} priority />
        <p className="text-[13px] font-semibold text-[#101010]">Your shop</p>
        <p className="mt-1 text-[11px] text-[#5c6366]">Coming soon</p>
      </div>
    </div>
  )
}
