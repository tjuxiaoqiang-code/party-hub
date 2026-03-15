'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'

const slides = [
  {
    title: 'Party Supplies Marketplace',
    subtitle: 'Find decorations, balloons, lighting & more. Buy or sell second-hand and save.',
    cta: 'Shop now',
    href: '/marketplace',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&h=600&fit=crop',
  },
  {
    title: 'Sell Your Used Party Items',
    subtitle: 'Turn leftover balloons, tableware and props into cash. List in minutes.',
    cta: 'Become a vendor',
    href: '/post',
    image: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=1200&h=600&fit=crop',
  },
  {
    title: 'Wedding & Birthday Ready',
    subtitle: 'Browse by category: wedding, birthday, balloon, lighting, photo booth and more.',
    cta: 'Explore',
    href: '/marketplace?category=wedding',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&h=600&fit=crop',
  },
]

export function HeroCarousel() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000)
    return () => clearInterval(t)
  }, [])

  const slide = slides[index]

  return (
    <div className="relative rounded-xl overflow-hidden bg-slate-100 min-h-[280px] sm:min-h-[360px]">
      <div className="absolute inset-0">
        <Image
          src={slide.image}
          alt=""
          fill
          className="object-cover transition-opacity duration-500"
          sizes="100vw"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 flex flex-col justify-center min-h-[280px] sm:min-h-[360px]">
        <h2 className="text-2xl sm:text-4xl font-bold text-white drop-shadow-md">{slide.title}</h2>
        <p className="mt-2 text-white/95 text-sm sm:text-lg max-w-xl">{slide.subtitle}</p>
        <Link
          href={slide.href}
          className="mt-6 inline-flex rounded-lg bg-primary-500 px-6 py-3 font-medium text-white hover:bg-primary-600 transition w-fit"
        >
          {slide.cta}
        </Link>
      </div>
      <button
        type="button"
        onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 flex items-center justify-center text-slate-700 hover:bg-white shadow"
        aria-label="Previous"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={() => setIndex((i) => (i + 1) % slides.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 flex items-center justify-center text-slate-700 hover:bg-white shadow"
        aria-label="Next"
      >
        ›
      </button>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            className={`w-2 h-2 rounded-full transition ${i === index ? 'bg-primary-400 scale-125' : 'bg-white/60'}`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
