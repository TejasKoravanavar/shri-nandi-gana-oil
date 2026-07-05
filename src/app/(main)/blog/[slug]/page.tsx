import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Calendar, User, Clock, ArrowLeft, Share2, MessageCircle } from 'lucide-react';
import PageHeader from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/supabase/server';

interface BlogPost {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  category: string;
  published_at: string;
  read_time: string;
  author_name: string;
}

const fallbackBlogs: Record<string, BlogPost> = {
  'why-wooden-ghani-oils-are-superior': {
    title: 'Why Traditional Wooden Ghani Oils are Superior to Refined Oils',
    slug: 'why-wooden-ghani-oils-are-superior',
    excerpt: 'Deep dive into the extraction methods, nutritional values, chemical usage, and heat effects in refined versus cold-pressed oils.',
    content: `
      <p>In modern kitchens, oils have become an indispensable part of our daily diet. However, the type of oil we choose plays a crucial role in our long-term health. Over the last few decades, highly processed "refined oils" have dominated supermarket shelves. But traditional wooden ghani cold-pressed oils are making a major comeback—and for good reasons.</p>
      
      <h3>What is Wooden Ghani (Lakka Ghani) Technology?</h3>
      <p>Wooden ghani, also known as Lakka Ghani, is a traditional Indian oil extraction technology that uses a slow-spinning wooden mortar and pestle. The seeds (like groundnuts, coconuts, or sesame seeds) are crushed slowly at room temperature. The wood absorbs any excess heat produced during friction, keeping temperatures strictly below 40°C. This is why it is called "cold pressed".</p>
      
      <h3>The Refinement Process: What Happens to Industrial Oils?</h3>
      <p>Unlike wooden ghani pressing, industrial oil extraction uses high heat, high pressure, and chemical solvents (like hexane) to extract the maximum yield from seeds. Because this raw oil is dark, smelly, and turns rancid quickly, it undergoes massive chemical processing:</p>
      <ul>
        <li><strong>Refining:</strong> Treated with strong alkalis to reduce free fatty acids.</li>
        <li><strong>Bleaching:</strong> Filtered through bleaching clays to strip natural colors.</li>
        <li><strong>Deodorizing:</strong> Heated under vacuum up to 230°C to destroy natural odors.</li>
      </ul>
      <p>By the time refining is complete, the oil is a clear, odorless, and nutritionally dead liquid. The healthy monounsaturated (MUFA) and polyunsaturated (PUFA) fats are partially converted into harmful trans fats due to high-temperature processing.</p>

      <h3>Why Wooden Ghani Oils are Superior:</h3>
      <ol>
        <li><strong>Nutrient Retention:</strong> Cold pressing preserves vitamins (especially Vitamin E), essential minerals, and healthy antioxidants.</li>
        <li><strong>Zero Chemicals:</strong> No hexane, artificial colors, fragrances, preservatives, or chemical clarifiers are added during extraction.</li>
        <li><strong>Authentic Flavor & Aroma:</strong> The oil retains the natural nutty taste and fresh aroma of seeds, enriching the flavor of your cooking.</li>
        <li><strong>Healthy Hearts:</strong> Rich in natural plant sterols, MUFA, and PUFA which help balance cholesterol levels.</li>
      </ol>
      
      <p>Choosing Shri Nandi wooden ghani oils means choosing natural, raw purity for your family. Try switching to cold pressed oils for your everyday cooking and experience the traditional difference in taste and health.</p>
    `,
    cover_image: '/images/ghani-machine.jpeg',
    category: 'cold-pressed-oils',
    published_at: '2026-07-01T10:00:00Z',
    read_time: '5 min read',
    author_name: 'Shri Nandi Mill',
  },
  'heart-health-benefits-groundnut-oil': {
    title: 'Heart Health Benefits of Cold Pressed Groundnut Oil',
    slug: 'heart-health-benefits-groundnut-oil',
    excerpt: 'Groundnut oil is rich in monounsaturated (MUFA) and polyunsaturated (PUFA) fatty acids, which actively help maintain healthy cholesterol.',
    content: `
      <p>Groundnut oil, commonly known as peanut oil, has been a staple in Indian households for centuries. While it fell out of favor due to the rise of marketed refined oils, health experts are now advising a return to traditional cold-pressed groundnut oil, particularly for its outstanding heart benefits.</p>

      <h3>Rich in Healthy Unsaturated Fats:</h3>
      <p>Groundnut oil contains a high percentage of monounsaturated (MUFA) and polyunsaturated (PUFA) fatty acids. Unlike saturated fats, these unsaturated fats actively help reduce low-density lipoprotein (LDL) or "bad" cholesterol in the bloodstream while maintaining high-density lipoprotein (HDL) or "good" cholesterol.</p>

      <h3>Loaded with Vitamin E (Antioxidants):</h3>
      <p>Cold-pressed groundnut oil is an excellent source of Vitamin E, a powerful fat-soluble antioxidant. Vitamin E helps protect body cells from damage caused by free radicals. For the heart, it prevents the oxidation of cholesterol, preventing plaque build-up in arteries (atherosclerosis).</p>

      <h3>Natural Plant Sterols (Phytosterols):</h3>
      <p>The oil contains high levels of phytosterols, primarily beta-sitosterol. These plant sterols are structurally similar to cholesterol and compete with cholesterol for absorption in the gut. This naturally lowers overall cholesterol absorption, supporting cardiovascular health.</p>

      <h3>High Smoke Point for Safe Cooking:</h3>
      <p>One of the major culinary advantages of groundnut oil is its high smoke point (approx 220°C). Unlike many other oils, it does not easily break down into toxic compounds when heated, making it exceptionally safe for deep frying, sautéing, and typical high-heat Indian cooking.</p>
    `,
    cover_image: '/images/oil-filtering.jpeg',
    category: 'health',
    published_at: '2026-06-25T12:00:00Z',
    read_time: '4 min read',
    author_name: 'Dr. Wellness',
  },
  'cooking-guidelines-best-frying-oils': {
    title: 'Cooking Guidelines: Best Oils for Deep Frying and Sautéing',
    slug: 'cooking-guidelines-best-frying-oils',
    excerpt: 'Understand smoke points, heat stability, oxidation rates, and flavor matching of different cold pressed oils in Indian kitchens.',
    content: `
      <p>Indian cuisine is incredibly diverse, utilizing a variety of cooking methods ranging from quick tempering (tadka) to deep frying (pakoras, pooris). Using the right oil for the right method is essential to maintain food quality and health benefits.</p>

      <h3>Understanding Smoke Points:</h3>
      <p>The smoke point of an oil is the temperature at which it starts to smoke and break down, releasing free radicals and toxic compounds. When choosing cold-pressed oils, it is important to match their smoke point to your cooking method.</p>

      <h3>Best Oils for High-Heat Cooking (Deep Frying, Roasting):</h3>
      <ul>
        <li><strong>Cold Pressed Groundnut Oil:</strong> With a smoke point of around 220°C, groundnut oil is the king of deep frying. It is highly stable and does not absorb the flavors of other foods cooked in it.</li>
        <li><strong>Cold Pressed Safflower Oil:</strong> Safflower oil has a high smoke point and is rich in polyunsaturated fats, making it another excellent choice for frying and baking.</li>
      </ul>

      <h3>Best Oils for Medium-Heat Cooking (Sautéing, Stir-frying, Tempering):</h3>
      <ul>
        <li><strong>Cold Pressed Coconut Oil:</strong> Stable at medium temperatures. Its rich, sweet aroma is perfect for South Indian dishes, curries, and baking.</li>
        <li><strong>Cold Pressed Sunflower Oil:</strong> Light and neutral, making it perfect for light sautéing, dressings, and baking without overriding other flavors.</li>
      </ul>

      <h3>Tips for Safe Cooking with Cold Pressed Oils:</h3>
      <ol>
        <li><strong>Do not reuse frying oil:</strong> Reheating oil multiple times lowers its smoke point and promotes oxidation, producing harmful free radicals.</li>
        <li><strong>Store in a cool, dark place:</strong> Cold pressed oils are raw and do not contain chemical preservatives. Store them in dark glass or metal containers away from direct heat and sunlight.</li>
      </ol>
    `,
    cover_image: '/images/hero-mill.jpeg',
    category: 'cooking',
    published_at: '2026-06-18T08:00:00Z',
    read_time: '6 min read',
    author_name: 'Chef Ananya',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = fallbackBlogs[slug];
  if (!blog) return {};
  return {
    title: blog.title,
    description: blog.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let blog: BlogPost | null = null;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('blogs')
      .select('*, profiles(full_name)')
      .eq('slug', slug)
      .eq('is_published', true)
      .single();

    if (data) {
      blog = {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt || '',
        content: data.content,
        cover_image: data.cover_image || '/images/ghani-machine.jpeg',
        category: data.category,
        published_at: data.published_at || data.created_at,
        read_time: '5 min read',
        author_name: data.profiles?.full_name || 'Shri Nandi Mill',
      };
    }
  } catch (err) {
    console.error('Error fetching blog detail:', err);
  }

  if (!blog) {
    blog = fallbackBlogs[slug] || null;
  }

  if (!blog) {
    notFound();
  }

  const formattedDate = new Date(blog.published_at).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="bg-[#faf7f0] pb-24">
      {/* Header Banner */}
      <PageHeader
        title={blog.title}
        subtitle={`${blog.category} • ${formattedDate}`}
        breadcrumbs={[
          { label: 'Blog', href: '/blog' },
          { label: blog.category, href: `/blog?category=${blog.category}` },
        ]}
      />

      {/* Main Content */}
      <article className="container mx-auto max-w-3xl px-4 mt-12 space-y-8 bg-white rounded-3xl p-6 md:p-12 shadow-sm border border-gray-100/50">
        {/* Back Link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-[#1a3c2a] hover:text-[#2d5016] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blog Listing
        </Link>

        {/* Cover Image */}
        <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden shadow-md">
          <Image
            src={blog.cover_image}
            alt={blog.title}
            fill
            className="object-cover object-center"
          />
        </div>

        {/* Author / Date Info */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-6 text-gray-500 font-sans text-xs">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2">
              <User className="w-4 h-4 text-amber-500" />
              Published by <strong className="text-gray-700">{blog.author_name}</strong>
            </span>
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              {formattedDate}
            </span>
          </div>
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            {blog.read_time}
          </span>
        </div>

        {/* Article HTML Content */}
        <div
          className="prose prose-emerald max-w-none font-sans text-sm md:text-base leading-relaxed text-gray-700 space-y-4"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

        {/* Share buttons */}
        <div className="border-t border-gray-100 pt-8 flex items-center justify-between gap-4 font-sans text-xs">
          <span className="text-gray-400 font-bold uppercase tracking-wider">Share Article</span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="w-9 h-9 rounded-xl border-gray-200 hover:bg-gray-50"
              title="Share on WhatsApp"
            >
              <MessageCircle className="w-4 h-4 text-green-600" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="w-9 h-9 rounded-xl border-gray-200 hover:bg-gray-50 flex items-center justify-center"
              title="Share on Facebook"
            >
              <svg className="w-4 h-4 text-blue-600 fill-current" viewBox="0 0 24 24">
                <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
              </svg>
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="w-9 h-9 rounded-xl border-gray-200 hover:bg-gray-50 flex items-center justify-center"
              title="Share on X"
            >
              <svg className="w-3.5 h-3.5 fill-current text-gray-800" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </Button>
          </div>
        </div>
      </article>
    </div>
  );
}
