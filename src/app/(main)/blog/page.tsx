import Link from 'next/link';
import Image from 'next/image';
import { Calendar, User, Clock, ArrowRight } from 'lucide-react';
import PageHeader from '@/components/shared/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/supabase/server';
import { BLOG_CATEGORIES } from '@/lib/constants';

interface BlogPost {
  id: string;
  title: string;
  title_kn: string;
  slug: string;
  excerpt: string;
  excerpt_kn: string;
  cover_image: string;
  category: string;
  published_at: string;
  read_time: string;
}

const fallbackBlogs: BlogPost[] = [
  {
    id: '1',
    title: 'Why Traditional Wooden Ghani Oils are Superior to Refined Oils',
    title_kn: 'ರಿಫೈನ್ಡ್ ಎಣ್ಣೆಗಳಿಗಿಂತ ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ಎಣ್ಣೆಗಳು ಏಕೆ ಶ್ರೇಷ್ಠ?',
    slug: 'why-wooden-ghani-oils-are-superior',
    excerpt: 'Deep dive into the extraction methods, nutritional values, chemical usage, and heat effects in refined versus cold-pressed oils.',
    excerpt_kn: 'ಸಂಸ್ಕರಿಸಿದ ಮತ್ತು ಗಾಣಿ ಎಣ್ಣೆಗಳ ನಡುವಿನ ವ್ಯತ್ಯಾಸಗಳು, ಪೌಷ್ಟಿಕಾಂಶದ ಮೌಲ್ಯಗಳು, ಮತ್ತು ರಾಸಾಯನಿಕ ಬಳಕೆಯ ಬಗ್ಗೆ ವಿವರವಾದ ಮಾಹಿತಿ.',
    cover_image: '/images/ghani-machine.jpeg',
    category: 'cold-pressed-oils',
    published_at: '2026-07-01T10:00:00Z',
    read_time: '5 min read',
  },
  {
    id: '2',
    title: 'Heart Health Benefits of Cold Pressed Groundnut Oil',
    title_kn: 'ಮರದ ಘಾಣಿ ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆಯಿಂದ ಹೃದಯದ ಆರೋಗ್ಯಕ್ಕೆ ಸಿಗುವ ಲಾಭಗಳು',
    slug: 'heart-health-benefits-groundnut-oil',
    excerpt: 'Groundnut oil is rich in monounsaturated (MUFA) and polyunsaturated (PUFA) fatty acids, which actively help maintain healthy cholesterol.',
    excerpt_kn: 'ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆಯು MUFA ಮತ್ತು PUFA ಕೊಬ್ಬಿನ ಆಮ್ಲಗಳಿಂದ ಸಮೃದ್ಧವಾಗಿದ್ದು, ಕೊಲೆಸ್ಟ್ರಾಲ್ ನಿಯಂತ್ರಣಕ್ಕೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
    cover_image: '/images/oil-filtering.jpeg',
    category: 'health',
    published_at: '2026-06-25T12:00:00Z',
    read_time: '4 min read',
  },
  {
    id: '3',
    title: 'Cooking Guidelines: Best Oils for Deep Frying and Sautéing',
    title_kn: 'ಅಡುಗೆ ಸಲಹೆಗಳು: ಆಳವಾದ ಕರಿಯಲು ಮತ್ತು ಒಗ್ಗರಣೆಗೆ ಯಾವ ಎಣ್ಣೆ ಉತ್ತಮ?',
    slug: 'cooking-guidelines-best-frying-oils',
    excerpt: 'Understand smoke points, heat stability, oxidation rates, and flavor matching of different cold pressed oils in Indian kitchens.',
    excerpt_kn: 'ಭಾರತೀಯ ಅಡುಗೆ ಮನೆಯಲ್ಲಿ ವಿವಿಧ ಕೋಲ್ಡ್ ಪ್ರೆಸ್ಡ್ ಎಣ್ಣೆಗಳ ಹೊಗೆ ಬಿಂದುಗಳು ಮತ್ತು ರುಚಿ ಹೊಂದಾಣಿಕೆಯ ಬಗ್ಗೆ ತಿಳಿಯಿರಿ.',
    cover_image: '/images/hero-mill.jpeg',
    category: 'cooking',
    published_at: '2026-06-18T08:00:00Z',
    read_time: '6 min read',
  },
];

export const metadata = {
  title: 'Health & Wellness Blog',
  description: 'Read articles about wooden ghani oils, traditional Indian food, and cooking advice for active health.',
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const categoryFilter = params.category || 'all';
  let blogs: BlogPost[] = [];

  try {
    const supabase = await createClient();
    let query = supabase
      .from('blogs')
      .select('*, profiles(full_name)')
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    if (categoryFilter !== 'all') {
      query = query.eq('category', categoryFilter);
    }

    const { data } = await query;

    if (data && data.length > 0) {
      blogs = data.map((b) => ({
        id: b.id,
        title: b.title,
        title_kn: b.title_kn || b.title,
        slug: b.slug,
        excerpt: b.excerpt || '',
        excerpt_kn: b.excerpt_kn || b.excerpt || '',
        cover_image: b.cover_image || '/images/ghani-machine.jpeg',
        category: b.category,
        published_at: b.published_at || b.created_at,
        read_time: '5 min read',
      }));
    }
  } catch (err) {
    console.error('Error fetching blogs:', err);
  }

  if (blogs.length === 0) {
    blogs =
      categoryFilter === 'all'
        ? fallbackBlogs
        : fallbackBlogs.filter((b) => b.category === categoryFilter);
  }

  return (
    <div className="space-y-16 pb-24 bg-[#faf7f0]">
      <PageHeader
        title="Our Health Blog"
        subtitle="Pure Living • Traditional Wisdom • Culinary Health"
        breadcrumbs={[{ label: 'Blog', href: '/blog' }]}
      />

      <section className="container mx-auto max-w-6xl px-4 space-y-12">
        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 font-sans text-xs uppercase font-bold tracking-wider">
          <Link
            href="/blog"
            className={`px-5 py-2.5 rounded-full border transition-all ${
              categoryFilter === 'all'
                ? 'bg-[#1a3c2a] border-[#1a3c2a] text-white'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            All Categories
          </Link>
          {BLOG_CATEGORIES.map((cat) => (
            <Link
              key={cat.value}
              href={`/blog?category=${cat.value}`}
              className={`px-5 py-2.5 rounded-full border transition-all ${
                categoryFilter === cat.value
                  ? 'bg-[#1a3c2a] border-[#1a3c2a] text-white'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {cat.label}
            </Link>
          ))}
        </div>

        {/* Blog Post Cards Grid */}
        {blogs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100 max-w-md mx-auto">
            <p className="text-gray-500 font-sans">No blog articles published in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((post) => {
              const formattedDate = new Date(post.published_at).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              });

              return (
                <Card
                  key={post.id}
                  className="bg-white border-none rounded-3xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
                >
                  <div>
                    {/* Cover Image */}
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block relative aspect-[16/10] overflow-hidden bg-gray-200"
                    >
                      <Image
                        src={post.cover_image}
                        alt={post.title}
                        fill
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                      <Badge className="absolute top-4 left-4 bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-lg px-2.5 py-1 text-[10px] font-sans font-bold border-none shadow">
                        {post.category}
                      </Badge>
                    </Link>

                    {/* Content */}
                    <div className="p-6 space-y-4">
                      {/* Meta */}
                      <div className="flex items-center gap-4 text-gray-400 text-xs font-sans">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-amber-500" />
                          {formattedDate}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          {post.read_time}
                        </span>
                      </div>

                      {/* Title */}
                      <Link href={`/blog/${post.slug}`}>
                        <h3 className="text-lg font-serif font-black text-[#1a3c2a] leading-snug group-hover:text-[#2d5016] transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                      </Link>

                      {/* Excerpt */}
                      <p className="text-gray-500 text-xs font-sans leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  {/* Footer Link */}
                  <div className="px-6 pb-6 pt-2">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1a3c2a] hover:text-[#2d5016]"
                    >
                      <span>Read Full Article</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
