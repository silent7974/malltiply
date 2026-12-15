'use client';
import { useState } from 'react'

export default function FaqDropdown() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqData = [
    {
      question: "How do I get paid?",
      answer:
        "Payments are released to sellers after successful delivery is confirmed.",
    },
    {
      question: "Will I have my own shop?",
      answer:
        "Yes. Every seller's own Malltiply shop is coming soon.",
    },
  ];

  return (
    <div className="bg-white">
      {faqData.map((item, index) => (
        <div
          key={index}
          className="px-[16px] border-b border-[#E0E0E0]"
        >
          {/* Question Row */}
          <button
            type="button"
            aria-expanded={openIndex === index}
            className="flex w-full justify-between items-center gap-3 text-left py-[16px] cursor-pointer"
            onClick={() =>
              setOpenIndex(openIndex === index ? null : index)
            }
          >
            <p className="text-[14px] text-black">
              {item.question}
            </p>
            <svg
              className={`shrink-0 w-[12px] h-[12px] text-black/50 transition-transform duration-300 ${
                openIndex === index ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Answer */}
          {openIndex === index && (
            <p className="text-[13px] leading-relaxed text-[#5c6366] pb-[16px]">
              {item.answer}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}