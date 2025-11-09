"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type SellerProfile = {
  sellerName: string;
  phone: string; // E.g. 91XXXXXXXXXX (country code without +)
  location: string;
};

type Product = {
  id: string;
  title: string;
  price: string;
  condition: "New" | "Like New" | "Good" | "Fair";
  category: string;
  location: string;
  description: string;
  imageUrl: string;
  keywords: string;
};

const defaultProfile: SellerProfile = {
  sellerName: "",
  phone: "",
  location: "",
};

const defaultProduct: Product = {
  id: "p1",
  title: "",
  price: "",
  condition: "Good",
  category: "",
  location: "",
  description: "",
  imageUrl: "",
  keywords: "",
};

function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw));
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue] as const;
}

function toSlug(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 64) || "product";
}

function makeWhatsappLink(phoneWithCountry: string, text: string) {
  const msg = encodeURIComponent(text);
  const phone = phoneWithCountry.replace(/[^0-9]/g, "");
  return `https://wa.me/${phone}?text=${msg}`;
}

function adVariants(p: Product, seller: SellerProfile) {
  const hashtags = [
    p.category,
    p.location || seller.location,
    p.condition,
    "deal",
    "sale",
    "marketplace",
  ]
    .filter(Boolean)
    .map((t) => `#${t.toLowerCase().replace(/\s+/g, "")}`)
    .slice(0, 6)
    .join(" ");

  const base = `${p.title} ? ?${p.price} (${p.condition}) in ${p.location || seller.location}`;
  const bullets = p.description
    .split(/\n|,|\.\s/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5)
    .map((s) => `? ${s}`)
    .join("\n");
  const cta = `DM or WhatsApp now to reserve. Fast delivery available.`;

  return [
    `?? ${base}\n\n${bullets}\n\n${cta}\n${hashtags}`,
    `?? Limited stock: ${p.title} at just ?${p.price}! ${p.condition}. Location: ${
      p.location || seller.location
    }. ${p.keywords ? "Keywords: " + p.keywords : ""}\n\n${cta} ${hashtags}`,
    `? ${p.title} ? perfect for you if you need ${
      p.keywords || "quality at a great price"
    }. Price: ?${p.price}. Condition: ${p.condition}.\n\n${cta}\n${hashtags}`,
  ];
}

function replyTemplates(p: Product, seller: SellerProfile) {
  const price = `Price is ?${p.price} (slightly negotiable).`;
  const meet = `Pickup at ${p.location || seller.location}. Delivery available with fee.`;
  const avail = `Yes, it's available. When would you like to check it?`;
  const wa = makeWhatsappLink(
    seller.phone,
    `Hi ${seller.sellerName || "Seller"}, interested in ${p.title} (?${p.price}).`
  );
  return [
    { q: "Final price?", a: `${price} ${meet}` },
    { q: "Available?", a: `${avail}` },
    { q: "Where to meet?", a: `${meet}` },
    { q: "Share more details?", a: `${p.description.slice(0, 240)}...` },
    { q: "WhatsApp?", a: `Please ping me on WhatsApp: ${wa}` },
  ];
}

function personas(p: Product) {
  const list = [
    {
      name: "Budget-focused buyer",
      hook: "Best value under your budget, hassle-free",
    },
    { name: "Quality-first", hook: "Verified condition, worry-free purchase" },
    { name: "Urgent need", hook: "Available today, quick handover" },
  ];
  return list;
}

export default function Home() {
  const [seller, setSeller] = useLocalStorage<SellerProfile>(
    "mp_seller",
    defaultProfile
  );
  const [product, setProduct] = useLocalStorage<Product>(
    "mp_product",
    defaultProduct
  );

  const slug = useMemo(() => toSlug(product.title || product.id), [product.title, product.id]);
  const leadLink = useMemo(() => {
    const u = new URL(typeof window !== "undefined" ? window.location.origin : "https://example.com");
    u.pathname = `/p/${slug}`;
    const params = new URLSearchParams({
      t: product.title,
      p: product.price,
      l: product.location || seller.location,
      d: product.description,
      ph: seller.phone,
      s: seller.sellerName || "",
      img: product.imageUrl || "",
    });
    u.search = params.toString();
    return u.toString();
  }, [product, seller, slug]);

  const variants = useMemo(() => adVariants(product, seller), [product, seller]);
  const replies = useMemo(() => replyTemplates(product, seller), [product, seller]);
  const who = useMemo(() => personas(product), [product]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <header className="sticky top-0 z-10 border-b border-zinc-200/60 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-black/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2 font-semibold">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-white dark:bg-white dark:text-black">AI</span>
            <span>Marketplace Agent</span>
          </div>
          <div className="text-sm opacity-70">Lead generator & ad helper</div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-3">
        <section className="md:col-span-1 space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900">
            <h2 className="mb-3 text-lg font-semibold">Seller profile</h2>
            <div className="space-y-3 text-sm">
              <div>
                <label className="mb-1 block opacity-70">Name</label>
                <input
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                  value={seller.sellerName}
                  onChange={(e) => setSeller({ ...seller, sellerName: e.target.value })}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="mb-1 block opacity-70">WhatsApp phone (with country code, e.g. 91xxxxxxxxxx)</label>
                <input
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                  value={seller.phone}
                  onChange={(e) => setSeller({ ...seller, phone: e.target.value })}
                  placeholder="91xxxxxxxxxx"
                />
              </div>
              <div>
                <label className="mb-1 block opacity-70">Base location</label>
                <input
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                  value={seller.location}
                  onChange={(e) => setSeller({ ...seller, location: e.target.value })}
                  placeholder="City / area"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900">
            <h2 className="mb-3 text-lg font-semibold">Share lead page</h2>
            <div className="space-y-3 text-sm">
              <div className="rounded-md border border-zinc-200 bg-zinc-50 p-2 text-xs dark:border-white/10 dark:bg-zinc-950 break-words">
                {leadLink}
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="rounded-md bg-zinc-900 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black"
                  onClick={() => navigator.clipboard.writeText(leadLink)}
                >
                  Copy link
                </button>
                <Link
                  className="rounded-md border px-3 py-2 text-xs hover:bg-zinc-100 dark:border-white/10 dark:hover:bg-zinc-800"
                  href={leadLink}
                  target="_blank"
                >
                  Open
                </Link>
              </div>
              <p className="text-xs opacity-70">Buyers can submit interest; it opens WhatsApp to message you.</p>
            </div>
          </div>
        </section>

        <section className="md:col-span-2 space-y-6">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900">
            <h2 className="mb-3 text-lg font-semibold">Product details</h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-sm opacity-70">Title</label>
                  <input
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                    value={product.title}
                    onChange={(e) => setProduct({ ...product, title: e.target.value })}
                    placeholder="e.g. iPhone 12 128GB Black"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-sm opacity-70">Price (?)</label>
                    <input
                      className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                      value={product.price}
                      onChange={(e) => setProduct({ ...product, price: e.target.value.replace(/[^0-9]/g, "") })}
                      placeholder="15000"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm opacity-70">Condition</label>
                    <select
                      className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                      value={product.condition}
                      onChange={(e) =>
                        setProduct({ ...product, condition: e.target.value as Product["condition"] })
                      }
                    >
                      <option>New</option>
                      <option>Like New</option>
                      <option>Good</option>
                      <option>Fair</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm opacity-70">Category</label>
                  <input
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                    value={product.category}
                    onChange={(e) => setProduct({ ...product, category: e.target.value })}
                    placeholder="Mobiles, Furniture, Bike, etc."
                  />
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-sm opacity-70">Location</label>
                  <input
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                    value={product.location}
                    onChange={(e) => setProduct({ ...product, location: e.target.value })}
                    placeholder="City / Area"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm opacity-70">Image URL (optional)</label>
                  <input
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                    value={product.imageUrl}
                    onChange={(e) => setProduct({ ...product, imageUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm opacity-70">Keywords (comma separated)</label>
                  <input
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                    value={product.keywords}
                    onChange={(e) => setProduct({ ...product, keywords: e.target.value })}
                    placeholder="warranty, fast delivery, original, bill"
                  />
                </div>
              </div>
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-sm opacity-70">Description</label>
              <textarea
                className="h-28 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-white/10 dark:bg-zinc-950"
                value={product.description}
                onChange={(e) => setProduct({ ...product, description: e.target.value })}
                placeholder={`Add key points on condition, usage, accessories, bill, warranty, delivery, negotiation...`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900">
              <h3 className="mb-2 text-base font-semibold">Ad copy ideas</h3>
              <div className="space-y-2 text-sm">
                {variants.map((v, i) => (
                  <div key={i} className="group rounded-md border border-zinc-200 p-2 dark:border-white/10">
                    <div className="whitespace-pre-wrap text-[13px] leading-5">{v}</div>
                    <div className="mt-2 flex gap-2">
                      <button
                        className="rounded-md border px-2 py-1 text-xs hover:bg-zinc-100 dark:border-white/10 dark:hover:bg-zinc-800"
                        onClick={() => navigator.clipboard.writeText(v)}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900">
              <h3 className="mb-2 text-base font-semibold">Reply templates</h3>
              <div className="space-y-2 text-sm">
                {replies.map((r, i) => (
                  <div key={i} className="rounded-md border border-zinc-200 p-2 dark:border-white/10">
                    <div className="text-[12px] opacity-60">{r.q}</div>
                    <div className="mt-1 text-[13px]">{r.a}</div>
                    <div className="mt-2">
                      <button
                        className="rounded-md border px-2 py-1 text-xs hover:bg-zinc-100 dark:border-white/10 dark:hover:bg-zinc-800"
                        onClick={() => navigator.clipboard.writeText(r.a)}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900">
              <h3 className="mb-2 text-base font-semibold">Who to target</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {who.map((p, i) => (
                  <li key={i}>
                    <span className="font-medium">{p.name}:</span> {p.hook}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs opacity-70">
                Use these angles for Marketplace title, description, and local groups.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900">
              <h3 className="mb-2 text-base font-semibold">Quick share</h3>
              <div className="space-y-2 text-sm">
                <button
                  className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  onClick={() =>
                    window.open(
                      makeWhatsappLink(
                        seller.phone,
                        `${product.title} ? ?${product.price}\n${leadLink}`
                      ),
                      "_blank"
                    )
                  }
                >
                  Share to WhatsApp
                </button>
                <button
                  className="rounded-md bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-black"
                  onClick={() => navigator.clipboard.writeText(`${product.title} ? ?${product.price}\n\n${variants[0]}\n\n${leadLink}`)}
                >
                  Copy post text
                </button>
              </div>
              <p className="mt-2 text-xs opacity-70">
                Post on FB Marketplace or local groups. Don?t spam; keep it relevant.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-10 text-center text-xs opacity-60">
        Built for Marketplace sellers. No server storage; data stays in your browser.
      </footer>
    </div>
  );
}
