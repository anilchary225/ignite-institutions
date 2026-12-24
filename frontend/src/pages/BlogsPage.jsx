import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { RouteLink, useParams } from "../router/BrowserRouter";
import {
  fadeUp, staggerContainer, cardReveal, defaultViewport,
} from "../animations/variants";
import { BLOG_POSTS, getBlogPost } from "../data/blogPosts";
import NotFoundPage from "./NotFoundPage";

const pageClass = "min-h-screen pt-24 bg-white dark:bg-neutral-950 px-4 py-10 text-black dark:text-white sm:px-6 lg:px-8 overflow-hidden";
const linkClass = "inline-flex items-center justify-center rounded-full bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-100";

function Tags({ tags }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span key={tag} className="rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">{tag}</span>
      ))}
    </div>
  );
}

function BlogCard({ blog }) {
  return (
    <motion.article variants={cardReveal} className="overflow-hidden rounded-[1.75rem] border border-neutral-300 bg-white text-neutral-950 transition duration-300 hover:shadow-[0_18px_50px_rgba(14,165,233,0.12)] dark:border-neutral-700 dark:bg-neutral-950 dark:text-white">
      <div className="grid grid-cols-[108px_minmax(0,1fr)] gap-0 sm:grid-cols-1 lg:grid-cols-[320px_1fr]">
        <figure className="relative min-h-[172px] aspect-auto sm:min-h-[240px] sm:aspect-square lg:aspect-auto overflow-hidden bg-sky-100 dark:bg-neutral-900">
          <img src={blog.image} alt={blog.imageAlt} width="512" height="512" className="absolute inset-0 h-full w-full object-cover object-[50%_32%] sm:object-center" />
          <span className="absolute left-4 top-4 hidden rounded-full sm:block bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">{blog.category}</span>
          <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent px-2.5 pb-2.5 pt-8 text-white sm:px-5 sm:pb-4 sm:pt-12">
            <p className="text-xs font-semibold sm:text-base">{blog.faculty}</p><p className="text-[10px] leading-tight text-white/85 sm:text-xs">{blog.facultyRole}</p>
          </figcaption>
        </figure>
        <div className="flex min-w-0 flex-col justify-between p-3 sm:p-7">
          <div>
            <p className="mb-1 text-[9px] font-bold uppercase tracking-wide text-orange-500 sm:hidden">{blog.category}</p>
            <h2 className="text-[15px] leading-snug font-bold tracking-tight sm:text-2xl sm:leading-8"><RouteLink className="hover:text-sky-700 dark:hover:text-sky-300" to={`/blogs/${blog.id}`}>{blog.title}</RouteLink></h2>
            <p className="mt-1.5 line-clamp-2 text-[11px] leading-[1.5] sm:mt-3 sm:line-clamp-none sm:text-sm sm:leading-7 text-neutral-600 dark:text-neutral-300">{blog.summary}</p>
            <div className="hidden sm:block"><Tags tags={blog.tags} /></div>
            <div className="mt-2 flex flex-wrap gap-1 sm:hidden">{blog.tags.slice(0, 2).map((tag) => <span key={tag} className="rounded-full bg-neutral-100 px-2 py-0.5 text-[9px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">{tag}</span>)}</div>
          </div>
          <div className="mt-3 flex justify-start sm:mt-5 sm:justify-end">
            <RouteLink to={`/blogs/${blog.id}`} className={`${linkClass} max-sm:px-3 max-sm:py-1.5 max-sm:text-[11px]`} aria-label={`Read more: ${blog.title}`}>Read more</RouteLink>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function BlogsPage() {
  return (
    <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className={pageClass}>
      <div className="mx-auto max-w-6xl">
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={defaultViewport} className="mb-8 flex items-end justify-between gap-4">
          <div>
            <motion.p variants={fadeUp} className="text-xs font-black uppercase tracking-[0.28em] text-orange-500">Ignite Blogs</motion.p>
            <motion.h1 variants={fadeUp} className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Insights from Ignite</motion.h1>
            <motion.p variants={fadeUp} className="mt-3 max-w-2xl text-sm leading-7 text-neutral-700 dark:text-neutral-300">Explore academic insights, college guidance, and stories from the Ignite community.</motion.p>
          </div>
          <motion.div variants={fadeUp}>
            <RouteLink to="/contact" className="hidden rounded-full bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-400 sm:inline-flex">Contact Us</RouteLink>
          </motion.div>
        </motion.div>
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={defaultViewport} className="grid gap-6">
          {BLOG_POSTS.map((blog) => <BlogCard key={blog.id} blog={blog} />)}
        </motion.div>
      </div>
    </motion.section>
  );
}

const headingId = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function articleOutline(blog) {
  return blog.sections.flatMap((section) => [
    { id: headingId(section.heading), label: section.heading, nested: false },
    ...section.blocks.filter((block) => block.type === "subheading").map((block) => ({
      id: headingId(block.text), label: block.text, nested: true,
    })),
  ]);
}

function ArticleTimeline({ blog, articleRef }) {
  const entries = useMemo(() => articleOutline(blog), [blog]);
  const listRef = useRef(null);
  const scrollRef = useRef(null);
  const [active, setActive] = useState(-1);
  const current = useRef(-1);
  const length = useMotionValue(0);
  const target = useMotionValue(0);
  const spring = useSpring(target, { stiffness: 180, damping: 32, mass: 0.55 });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const list = listRef.current;
      if (!list || list.getClientRects().length === 0) return;
      const dots = [...list.querySelectorAll("[data-timeline-dot]")];
      const headings = entries.map((entry) => document.getElementById(entry.id));
      if (dots.length !== entries.length || headings.some((heading) => !heading)) return;
      const listTop = list.getBoundingClientRect().top;
      const centers = dots.map((dot) => {
        const rect = dot.getBoundingClientRect();
        return rect.top - listTop + rect.height / 2;
      });
      const positions = centers.map((center) => center - centers[0]);
      length.set(positions.at(-1) || 0);
      const trigger = Math.min(210, Math.max(120, window.innerHeight * 0.28));
      const tops = headings.map((heading) => heading.getBoundingClientRect().top);
      let index = -1;
      for (let i = 0; i < tops.length; i++) if (tops[i] <= trigger) index = i;
      let next = 0;
      if (index >= 0) {
        const fraction = index + 1 < tops.length
          ? Math.max(0, Math.min(1, (trigger - tops[index]) / Math.max(1, tops[index + 1] - tops[index])))
          : 0;
        next = positions[index] + ((positions[index + 1] ?? positions[index]) - positions[index]) * fraction;
      }
      target.set(next);
      if (index !== current.current) {
        current.current = index;
        setActive(index);
        // Keep the current heading readable inside a short sidebar, without moving the article.
        const scroller = scrollRef.current;
        const selected = dots[index]?.closest("li");
        if (scroller && selected) {
          const outer = scroller.getBoundingClientRect();
          const inner = selected.getBoundingClientRect();
          const delta = inner.bottom > outer.bottom ? inner.bottom - outer.bottom + 12
            : inner.top < outer.top ? inner.top - outer.top - 12 : 0;
          if (delta) scroller.scrollBy({ top: delta, behavior: reduceMotion ? "instant" : "smooth" });
        }
      }
    };
    const requestUpdate = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    const observer = new ResizeObserver(requestUpdate);
    if (articleRef.current) observer.observe(articleRef.current);
    if (listRef.current) observer.observe(listRef.current);
    requestUpdate();
    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [entries, articleRef, length, target, reduceMotion]);

  const jump = (event, id) => {
    const heading = document.getElementById(id);
    if (!heading || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const details = event.currentTarget.closest("details");
    if (details) details.open = false;
    window.history.replaceState(window.history.state, "", `#${id}`);
    requestAnimationFrame(() => heading.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" }));
  };

  return (
    <>
      <details className="order-first rounded-2xl border border-neutral-200 p-4 dark:border-neutral-700 lg:hidden">
        <summary className="cursor-pointer font-semibold">On this page</summary>
        <nav aria-label="Article contents" className="mt-3 grid gap-2 text-sm">
          {entries.map((entry) => <a key={entry.id} href={`#${entry.id}`} onClick={(event) => jump(event, entry.id)} className={`rounded px-2 py-1 text-neutral-700 hover:text-sky-700 dark:text-neutral-300 dark:hover:text-sky-300 ${entry.nested ? "ml-4" : ""}`}>{entry.label}</a>)}
        </nav>
      </details>
      <aside aria-label="Article navigation" className="hidden self-start lg:sticky lg:top-28 lg:block">
        <div className="border-b border-neutral-200 pb-3 dark:border-neutral-800">
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-orange-500">On this page</p>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{active < 0 ? "Start reading" : `Section ${active + 1} of ${entries.length}`}</p>
        </div>
        <nav ref={scrollRef} aria-label="Article contents" className="mt-3 max-h-[calc(100dvh-12rem)] overflow-y-auto overscroll-contain pr-2 [scrollbar-width:thin]">
          <div className="relative">
            <motion.div aria-hidden="true" className="pointer-events-none absolute left-[7px] top-[18px] w-[2px] rounded-full bg-neutral-200 dark:bg-neutral-700" style={{ height: length }} />
            <motion.div aria-hidden="true" data-reading-progress className="pointer-events-none absolute left-[7px] top-[18px] w-[2px] rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.25)]" style={{ height: reduceMotion ? target : spring }} />
            <ol ref={listRef} className="relative space-y-1 py-1 pl-6">
            {entries.map((entry, index) => (
              <li key={entry.id} className="relative">
                <span data-timeline-dot aria-hidden="true" className={`absolute -left-[21px] top-[9px] size-[10px] rounded-full border-2 motion-safe:transition-all motion-safe:duration-300 ${index <= active ? "border-orange-500 bg-orange-500" : "border-neutral-300 bg-white dark:border-neutral-600 dark:bg-neutral-950"} ${index === active ? "ring-4 ring-orange-500/20 scale-110" : ""}`} />
                <a href={`#${entry.id}`} onClick={(event) => jump(event, entry.id)} aria-current={index === active ? "location" : undefined} className={`block rounded-lg px-2 py-1.5 text-[12px] leading-[1.45] motion-safe:transition-colors motion-safe:duration-300 focus-visible:outline-2 focus-visible:outline-orange-500 ${entry.nested ? "pl-4" : ""} ${index === active ? "bg-orange-50 font-semibold text-orange-700 dark:bg-orange-500/10 dark:text-orange-300" : index < active ? "text-neutral-700 dark:text-neutral-300" : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"}`}>
                  {entry.label}
                </a>
              </li>
            ))}
            </ol>
          </div>
        </nav>
      </aside>
    </>
  );
}

function BlogArticle({ blog }) {
  const articleRef = useRef(null);
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const target = document.getElementById(id);
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }, [blog.id]);

  return (
    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} className={`ignite-blog-detail ${pageClass.replace("overflow-hidden", "")}`}>
      <article className="mx-auto max-w-6xl">
        <RouteLink to="/blogs" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline dark:text-sky-300">← Back to blogs</RouteLink>
        <header className="mt-6 overflow-hidden rounded-[1.75rem] border border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900">
          <div className="grid lg:grid-cols-[320px_1fr]">
            <figure className="relative min-h-[240px] aspect-square lg:aspect-auto bg-sky-100 dark:bg-neutral-900 overflow-hidden">
              <img src={blog.image} alt={blog.imageAlt} width="512" height="512" className="absolute inset-0 h-full w-full object-cover object-center" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent px-5 pb-4 pt-12 text-white">
                <p className="font-semibold">{blog.faculty}</p><p className="text-xs text-white/85">{blog.facultyRole}</p>
              </figcaption>
            </figure>
            <div className="flex flex-col justify-center p-6 sm:p-9">
              <p className="text-xs font-black uppercase tracking-[0.23em] text-orange-500">{blog.category}</p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{blog.title}</h1>
              <p className="mt-4 text-sm leading-7 text-neutral-600 dark:text-neutral-300">{blog.summary}</p>
              <Tags tags={blog.tags} />
            </div>
          </div>
        </header>
        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_290px]">
          <div ref={articleRef} className="min-w-0 max-w-3xl space-y-10">
          {blog.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 id={headingId(section.heading)} className="scroll-mt-32 border-l-4 border-orange-500 pl-4 text-2xl font-bold tracking-tight">{section.heading}</h2>
              {section.blocks.map((block, index) => {
                if (block.type === "subheading") return <h3 key={index} id={headingId(block.text)} className="scroll-mt-32 pt-2 text-lg font-semibold text-sky-800 dark:text-sky-300">{block.text}</h3>;
                if (block.type === "list") return <ul key={index} className="list-disc space-y-2 rounded-2xl bg-sky-50 py-4 pl-10 pr-5 text-sm leading-7 text-neutral-800 marker:text-sky-600 dark:bg-neutral-900 dark:text-neutral-200">{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
                return <p key={index} className="text-sm leading-7 sm:text-base sm:leading-8 text-neutral-700 dark:text-neutral-300">{block.text}</p>;
              })}
            </section>
          ))}
          <div className="rounded-[1.75rem] border border-sky-200 bg-sky-50 p-6 dark:border-neutral-700 dark:bg-neutral-900">
            <h2 className="text-xl font-bold">Explore programmes at Ignite</h2>
            <p className="mt-2 text-sm leading-7 text-neutral-700 dark:text-neutral-300">Get more information from our admissions team.</p>
            <RouteLink to="/contact" className={`mt-4 ${linkClass}`}>Contact Us</RouteLink>
          </div>
          </div>
          <ArticleTimeline blog={blog} articleRef={articleRef} />
        </div>
      </article>
    </motion.section>
  );
}

export function BlogDetailPage() {
  const { blogId } = useParams();
  const blog = getBlogPost(blogId);
  return blog ? <BlogArticle key={blog.id} blog={blog} /> : <NotFoundPage />;
}
