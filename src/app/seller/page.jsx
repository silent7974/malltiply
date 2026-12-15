import Image from 'next/image'
import Link from 'next/link'
import FaqDropdown from '@/app/seller/components/FaqDropdown'
import ShopPreview from '@/app/seller/components/ShopPreview'
import SellerFooter from '@/app/seller/components/SellerFooter'

const SIGNUP_ROUTE = '/seller/normal/signup'

const heading = 'font-[family-name:var(--font-montserrat)]'

const steps = [
  {
    title: 'Create your seller account',
    text: 'Register with your contact details, product category and location in Abuja.',
  },
  {
    title: 'Add your products',
    text: 'Upload photos, prices and stock from your seller dashboard.',
  },
  {
    title: 'Receive orders',
    text: 'Buyers order and pay through Paystack. Delivery within Abuja is by dispatch rider.',
  },
]

export default function SellerIndexPage() {
  return (
    <div className="min-h-screen bg-[#EEF4F5] text-[#101010]">
      <nav className="flex h-[64px] items-center justify-between bg-[#101010] px-4">
        <div className="flex items-center gap-2">
          <Image src="/malltiply-logo-seller.svg" alt="" width={32} height={31} priority />
          <div className={`${heading} leading-none`}>
            <p className="text-[15px] font-semibold text-white">Malltiply</p>
            <p className="mt-1 text-[11px] font-medium text-[#C7C5C5]">Seller Center</p>
          </div>
        </div>
        <Link href="/seller/signin" className="py-2 pl-3 text-[14px] font-semibold text-white">
          Sign in
        </Link>
      </nav>

      <main>
        <header className="bg-[linear-gradient(180deg,#101010_55%,#005770_100%)] px-5 pt-8 text-center">
          <h1 className={`${heading} text-balance text-[26px] font-bold leading-[1.25] text-white`}>
            Sell through Malltiply and have your own shop
          </h1>
          <p className="mx-auto mt-3 max-w-[320px] text-[14px] leading-relaxed text-[#d3dcde]">
            Malltiply is an online marketplace for fashion sellers and buyers in Abuja.
          </p>
          <Link
            href={SIGNUP_ROUTE}
            className="mx-auto mt-5 flex h-[48px] max-w-[320px] items-center justify-center rounded-[10px] bg-white text-[15px] font-semibold text-[#005770]"
          >
            Create seller account
          </Link>
          <div className="mt-8 pb-8">
            <ShopPreview />
          </div>
        </header>

        <section className="px-5 py-10">
          <h2 className={`${heading} text-[20px] font-semibold`}>What sellers get</h2>
          <p className="mt-3 text-[14px] leading-relaxed text-[#3d4447]">
            A place to list your products on the marketplace, and a seller dashboard to manage
            your products and orders.
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-[#3d4447]">
            Coming soon: your own Malltiply shop, one place for buyers to see what you sell.
          </p>
        </section>

        <section className="bg-white px-5 py-10">
          <h2 className={`${heading} text-[20px] font-semibold`}>How selling works</h2>
          <ol className="mt-6 space-y-6">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#005770] text-[14px] font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold">{step.title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#4b5356]">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="py-10">
          <h2 className={`${heading} px-5 text-[20px] font-semibold`}>Common seller questions</h2>
          <div className="mt-4">
            <FaqDropdown />
          </div>
        </section>

        <section className="bg-[#101010] px-5 py-10 text-center">
          <h2 className={`${heading} text-[20px] font-semibold text-white`}>Ready to join?</h2>
          <p className="mt-2 text-[13px] text-[#d3dcde]">Start by creating your seller account.</p>
          <Link
            href={SIGNUP_ROUTE}
            className="mx-auto mt-5 flex h-[48px] max-w-[320px] items-center justify-center rounded-[10px] bg-white text-[15px] font-semibold text-[#005770]"
          >
            Create seller account
          </Link>
        </section>
      </main>

      <SellerFooter />
    </div>
  )
}
