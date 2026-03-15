import Link from 'next/link'
import Image from 'next/image'

const posts = [
  {
    id: '1',
    title: 'Balloon Arch DIY: Tips for a Stunning Backdrop',
    excerpt: 'How to build a photo-worthy balloon arch on a budget using second-hand kits.',
    comments: 12,
    date: 'August 13, 2025',
    category: 'Balloon',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=380&fit=crop',
    href: '/marketplace?category=balloon',
  },
  {
    id: '2',
    title: 'Wedding Decor on a Budget: Reuse & Resell',
    excerpt: 'Plan your big day with pre-loved centerpieces and table runners.',
    comments: 8,
    date: 'August 10, 2025',
    category: 'Wedding',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=380&fit=crop',
    href: '/marketplace?category=wedding',
  },
  {
    id: '3',
    title: 'Best Lighting for Outdoor Parties',
    excerpt: 'String lights, lanterns and LED options that work in any space.',
    comments: 5,
    date: 'August 5, 2025',
    category: 'Lighting',
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=380&fit=crop',
    href: '/marketplace?category=lighting',
  },
]

export function VendorNewsBlogs() {
  return (
    <section className="py-14 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Vendor News & Blogs</h2>
        <p className="text-slate-600 mb-8 max-w-2xl">
          Tips, inspiration and updates from the PartyHub community. Find ideas for your next event and shop used party supplies.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article key={post.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden card-hover">
              <Link href={post.href} className="block group">
                <div className="aspect-[16/10] relative bg-slate-100">
                  <Image
                    src={post.image}
                    alt=""
                    fill
                    className="object-cover group-hover:scale-105 transition duration-300"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <span className="absolute top-3 left-3 rounded bg-primary-500 text-white px-2 py-1 text-xs font-medium" title="Featured">
                    Pinned
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900 group-hover:text-primary-600 transition line-clamp-2">
                      {post.title}
                    </h3>
                    <span className="text-slate-400 text-sm flex items-center gap-1 shrink-0">
                      💬 {post.comments}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-2 line-clamp-2">{post.excerpt}</p>
                  <div className="flex items-center gap-2 mt-3 text-sm text-slate-500">
                    <span>{post.date}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-primary-600 font-medium">{post.category}</span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
