'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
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

const VIEWPORT = { once: true, margin: '0px 0px -40px 0px' }

export default function SellerIndexPage() {
  const reduce = useReducedMotion()

  const intro = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, ease: 'easeOut', delay },
        }

  const reveal = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          whileInView: { opacity: 1, y: 0 },
          viewport: VIEWPORT,
          transition: { duration: 0.45, ease: 'easeOut', delay },
        }

  const pulse = reduce
    ? undefined
    : {
        boxShadow: [
          '0 0 0 0 rgba(255,255,255,0.45)',
          '0 0 0 12px rgba(255,255,255,0)',
        ],
      }
  const pulseTransition = { duration: 1.6, repeat: Infinity, ease: 'easeOut', delay: 0.6 }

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
        <header className="relative overflow-hidden bg-[linear-gradient(180deg,#101010_40%,#005770_85%)] px-5 pt-8 text-center">
          {/* Subtle blue wave lapping along the black→blue transition. */}
          {!reduce && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute bottom-0 left-0 top-[50%] w-[200%]"
              animate={{ x: ['0%', '-50%'] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
              <svg
                viewBox="0 0 1440 120"
                preserveAspectRatio="none"
                className="h-full w-full"
              >
                <path
                  d="M0,40 Q180,0 360,40 T720,40 T1080,40 T1440,40 L1440,120 L0,120 Z"
                  fill="#005770"
                />
              </svg>
            </motion.div>
          )}

          <div className="relative">
            <motion.h1
              {...intro(0)}
              className={`${heading} text-balance text-[26px] font-bold leading-[1.25] text-white`}
            >
              Sell through Malltiply and have your own shop
            </motion.h1>

            <motion.p
              {...intro(0.1)}
              className="mx-auto mt-3 max-w-[320px] text-[14px] leading-relaxed text-[#d3dcde]"
            >
              Malltiply is an online marketplace for fashion sellers and buyers in Abuja.
            </motion.p>

            <motion.div {...intro(0.2)} className="mx-auto mt-5 max-w-[320px]">
              <motion.div
                className="rounded-[10px]"
                animate={pulse}
                transition={pulseTransition}
              >
                <Link
                  href={SIGNUP_ROUTE}
                  className="flex h-[48px] items-center justify-center rounded-[10px] bg-white text-[15px] font-semibold text-[#005770]"
                >
                  Create seller account
                </Link>
              </motion.div>
            </motion.div>

            <motion.div {...intro(0.3)} className="mt-8 pb-8">
              <ShopPreview />
            </motion.div>
          </div>
        </header>

        <section className="px-5 py-10 text-center">
          <motion.h2 {...reveal(0)} className={`${heading} text-[20px] font-semibold`}>
            What sellers get
          </motion.h2>
          <motion.p
            {...reveal(0.05)}
            className="mx-auto mt-3 max-w-[340px] text-[14px] leading-relaxed text-[#3d4447]"
          >
            A place to list your products on the marketplace, and a seller dashboard to manage
            your products and orders.
          </motion.p>
          <motion.p
            {...reveal(0.1)}
            className="mx-auto mt-3 max-w-[340px] text-[14px] leading-relaxed text-[#3d4447]"
          >
            Coming soon: your own Malltiply shop, one place for buyers to see what you sell.
          </motion.p>
        </section>

        <section className="bg-white px-5 py-10">
          <motion.h2 {...reveal(0)} className={`${heading} text-center text-[20px] font-semibold`}>
            How selling works
          </motion.h2>
          <ol className="mt-6 space-y-6">
            {steps.map((step, i) => (
              <motion.li key={step.title} {...reveal(i * 0.08)} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#005770] text-[14px] font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold">{step.title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#4b5356]">{step.text}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </section>

        <section className="py-10">
          <motion.h2 {...reveal(0)} className={`${heading} px-5 text-center text-[20px] font-semibold`}>
            Common seller questions
          </motion.h2>
          <motion.div {...reveal(0.05)} className="mt-4">
            <FaqDropdown />
          </motion.div>
        </section>

        <section className="bg-[#101010] px-5 py-10 text-center">
          <motion.h2 {...reveal(0)} className={`${heading} text-[20px] font-semibold text-white`}>
            Ready to join?
          </motion.h2>
          <motion.p {...reveal(0.05)} className="mt-2 text-[13px] text-[#d3dcde]">
            Start by creating your seller account.
          </motion.p>
          <motion.div {...reveal(0.1)} className="mx-auto mt-5 max-w-[320px]">
            <motion.div
              className="rounded-[10px]"
              animate={pulse}
              transition={pulseTransition}
            >
              <Link
                href={SIGNUP_ROUTE}
                className="flex h-[48px] items-center justify-center rounded-[10px] bg-white text-[15px] font-semibold text-[#005770]"
              >
                Create seller account
              </Link>
            </motion.div>
          </motion.div>
        </section>
      </main>

      <SellerFooter />
    </div>
  )
}
