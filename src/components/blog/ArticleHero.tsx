import Image from "next/image";
import { Blog } from "@/data/blogs";

interface ArticleHeroProps {
  blog: Blog;
}

function renderHeroTitle(title: string, coloredTitle?: string) {
  if (!title || !coloredTitle) return <>{title}</>;

  const index = title.toLowerCase().indexOf(coloredTitle.toLowerCase());
  if (index === -1) return <>{title}</>;

  const before = title.slice(0, index);
  const match = title.slice(index, index + coloredTitle.length);
  const after = title.slice(index + coloredTitle.length);
  console.log("before :", before)
  console.log("match :", match)
  console.log('after :', )

  return (
    <>
      {before}
      <em className="text-[#d6ac60] italic">{match}</em>
      {after}
    </>
  );
}
export default function ArticleHero({ blog }: ArticleHeroProps) {
  const formattedDate = new Date(blog.publishedAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  if (blog.heroImage) {
    return (
      <header className="relative h-[70vh] min-h-[480px] max-h-[700px] flex items-center overflow-hidden">
        <Image
          src={blog.heroImage}
          alt={blog.heroTitle}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/25 to-transparent" />

        <div className="relative z-10 w-full pl-12 pr-6">
          <p className="text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-[#d6ac60] mb-5">
            {blog.eyebrow}
          </p>

          <h1 className="font-playfair text-white text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight max-w-3xl mb-7">
            {renderHeroTitle(blog.heroTitle, blog.coloredTitle)}
          </h1>

          <p className="text-white/80 text-lg md:text-xl font-light leading-relaxed max-w-2xl mb-10">
            {blog.leadText}
          </p>

          <div className="flex flex-wrap gap-6 text-[0.78rem] tracking-[0.12em] uppercase text-white/55 font-normal">
            <span>{formattedDate}</span>
            <span>{blog.readTime}</span>
            <span>{blog.category}</span>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      className="relative py-24 md:py-32 overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #1a1a4d 0%, #2a2a5a 50%, #1a1a4d 100%)",
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 20% 80%, rgba(214,172,96,0.15) 0%, transparent 55%)",
        }}
      />
      <div
        className="absolute top-0 right-0 w-1/2 h-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 80% 40%, rgba(214,172,96,0.07) 0%, transparent 65%)",
        }}
      />

      <div className="relative z-10 w-full pl-12 pr-6">
        <p className="text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-[#d6ac60] mb-5">
          {blog.eyebrow}
        </p>

        <h1 className="font-playfair text-white text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.08] tracking-tight max-w-3xl mb-7">
            {renderHeroTitle(blog.heroTitle, blog.coloredTitle)}
        </h1>

        <p className="text-white/80 text-lg md:text-xl font-light leading-relaxed max-w-2xl mb-10">
          {blog.leadText}
        </p>

        <div className="flex flex-wrap gap-6 text-[0.78rem] tracking-[0.12em] uppercase text-white/55 font-normal">
          <span>{formattedDate}</span>
          <span>{blog.readTime}</span>
          <span>{blog.category}</span>
        </div>
      </div>
    </header>
  );
}
