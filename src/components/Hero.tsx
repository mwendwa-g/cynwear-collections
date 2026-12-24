import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="w-full border-b border-foreground/10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 lg:min-h-[600px]">
        {/* Left Copy Column */}
        <div className="flex flex-col justify-center px-5 sm:px-8 lg:px-14 pt-10 pb-8 lg:py-20">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-camel uppercase mb-4">
            NEW SEASON
          </span>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.12] text-foreground mb-5">
            Crafted to Carry <br className="hidden sm:inline" />
            You Further
          </h1>

          <p className="text-sm sm:text-base leading-relaxed text-foreground/75 max-w-md mb-8">
            Experience the pinnacle of artisanal craftsmanship with our hand-finished Italian leather shoes and bags, designed for the modern journey.
          </p>

          <div>
            <Link
              href="#the-edit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-foreground text-background text-xs font-medium tracking-[0.16em] uppercase px-8 py-4 rounded-full hover:bg-espresso transition-colors"
            >
              <span>SHOP COLLECTION</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right Hero Image Column */}
        <div className="px-5 pb-10 lg:p-0">
          <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:h-full overflow-hidden bg-espresso/10">
            <Image
              src="/images/hero.webp"
              alt="Handcrafted leather bags and stiletto heel"
              fill
              priority
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
