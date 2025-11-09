import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-static";

function getParam(searchParams: URLSearchParams, key: string) {
  return (searchParams.get(key) || "").trim();
}

function makeWhatsappLink(phoneWithCountry: string, text: string) {
  const msg = encodeURIComponent(text);
  const phone = phoneWithCountry.replace(/[^0-9]/g, "");
  return `https://wa.me/${phone}?text=${msg}`;
}

export default function LeadPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
  const sp = new URLSearchParams(
    Object.entries(searchParams).flatMap(([k, v]) =>
      typeof v === "string" ? [[k, v]] : Array.isArray(v) ? v.map((vv) => [k, vv]) : []
    ) as [string, string][]
  );

  const title = getParam(sp, "t") || "Product";
  const price = getParam(sp, "p");
  const location = getParam(sp, "l");
  const description = getParam(sp, "d");
  const phone = getParam(sp, "ph");
  const seller = getParam(sp, "s") || "Seller";
  const img = getParam(sp, "img");

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6">
          <Link href="/" className="text-xs text-zinc-600 underline underline-offset-4 hover:text-zinc-900 dark:text-zinc-400">Back to agent</Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900">
          {img ? (
            <div className="relative h-56 w-full">
              <Image src={img} alt={title} fill className="object-cover" />
            </div>
          ) : null}
          <div className="p-5">
            <h1 className="text-xl font-semibold">{title}</h1>
            <div className="mt-1 text-sm opacity-70">
              {price ? <span>?{price}</span> : null}
              {price && location ? <span> ? </span> : null}
              {location ? <span>{location}</span> : null}
            </div>
            {description ? (
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 opacity-90">{description}</p>
            ) : null}

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                href={makeWhatsappLink(
                  phone,
                  `Hi ${seller}, I'm interested in ${title} (${price ? `?${price}` : ""}). Can we chat?`
                )}
                target="_blank"
                className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Message on WhatsApp
              </a>
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center justify-center rounded-md border border-zinc-200 px-4 py-3 text-sm hover:bg-zinc-100 dark:border-white/10 dark:hover:bg-zinc-800"
              >
                Call seller
              </a>
            </div>

            <div className="mt-6 rounded-lg bg-zinc-50 p-3 text-xs dark:bg-zinc-950">
              <div className="font-medium">Safe buying tips</div>
              <ul className="mt-1 list-disc space-y-1 pl-5 opacity-80">
                <li>Meet at a public place and inspect well.</li>
                <li>Verify bill/warranty and original accessories.</li>
                <li>Pay only after checking the item thoroughly.</li>
              </ul>
            </div>

            <div className="mt-6 text-xs opacity-60">Seller: {seller}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
