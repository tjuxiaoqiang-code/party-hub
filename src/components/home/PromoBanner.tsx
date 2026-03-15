import Link from 'next/link'
import Image from 'next/image'

export function PromoBanner() {
  return (
    <section className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="relative rounded-2xl overflow-hidden min-h-[180px] sm:min-h-[200px] flex flex-col sm:flex-row items-center justify-between gap-6 py-8 px-6 sm:px-10"
          style={{
            background: 'linear-gradient(90deg, #f97316 0%, #fb923c 35%, #93c5fd 80%, #bfdbfe 100%)',
          }}
        >
          <div className="flex-1 text-white z-10">
            <p className="text-white/90 text-sm sm:text-base">PartyHub Special Offer</p>
            <h3 className="text-xl sm:text-2xl font-bold mt-1">
              PARTY SUPPLIES & DECORATIONS SALE UP TO 70% OFF
            </h3>
            <p className="mt-2 text-white/90 text-sm">
              Balloons, tableware, lighting and more. Second-hand deals for your next event.
            </p>
          </div>
          <Link
            href="/marketplace"
            className="shrink-0 rounded-lg bg-amber-400 text-slate-900 px-6 py-3 font-bold hover:bg-amber-300 transition shadow-lg z-10"
          >
            Shop now &gt;
          </Link>
          <div className="absolute right-0 top-0 bottom-0 w-64 sm:w-80 opacity-90 hidden sm:block relative">
            <Image
              src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400&h=300&fit=crop"
              alt=""
              fill
              className="object-cover object-left"
              sizes="320px"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
