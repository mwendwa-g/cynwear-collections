export interface ProductVariant {
  name: string;
  hex: string;
  image?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: "HEELS" | "SNEAKERS" | "TOTES" | "CROSSBODY";
  group: "shoes" | "bags";
  priceKes: number;
  tags: string[];
  image: string;
  gallery?: string[];
  description: string;
  variants: ProductVariant[];
}

export const PRODUCTS: Product[] = [
  {
    id: "1",
    slug: "aurelia-stiletto-heel",
    name: "Aurelia Stiletto Heel",
    category: "HEELS",
    group: "shoes",
    priceKes: 495,
    tags: ["NEW"],
    image: "/images/aurelia-stiletto-heel.webp",
    description:
      "Sculpted black patent stiletto with an architectural ankle strap and cushioned leather footbed.",
    variants: [],
  },
  {
    id: "2",
    slug: "costa-leather-sneaker",
    name: "Costa Leather Sneaker",
    category: "SNEAKERS",
    group: "shoes",
    priceKes: 325,
    tags: [],
    image: "/images/costa-leather-sneaker.webp",
    description:
      "Minimalist full-grain white leather low-top sneaker built for everyday comfort.",
    variants: [],
  },
  {
    id: "3",
    slug: "maren-structured-tote",
    name: "Maren Structured Tote",
    category: "TOTES",
    group: "bags",
    priceKes: 4500,
    tags: ["BESTSELLER"],
    image: "/images/maren-structured-tote.webp",
    gallery: [
      "/images/maren-structured-tote.webp",
      "/images/maren-tote-angle-2.webp",
      "/images/maren-tote-detail.webp",
    ],
    description:
      "Handcrafted from full-grain Italian leather, the Maren Structured Tote blends architectural silhouette with effortless daily utility.",
    variants: [
      { name: "Espresso Brown", hex: "#4A3525" },
      { name: "Matte Black", hex: "#141414" },
      { name: "Tan", hex: "#C69C6D" },
    ],
  },
  {
    id: "4",
    slug: "vesper-crossbody",
    name: "Vesper Crossbody",
    category: "CROSSBODY",
    group: "bags",
    priceKes: 380,
    tags: [],
    image: "/images/vesper-crossbody.webp",
    description:
      "Compact saddle crossbody in warm caramel leather with an adjustable shoulder strap.",
    variants: [],
  },
  {
    id: "5",
    slug: "lorenza-block-heel-pump",
    name: "Lorenza Block Heel Pump",
    category: "HEELS",
    group: "shoes",
    priceKes: 430,
    tags: [],
    image: "/images/lorenza-block-heel-pump.webp",
    description:
      "Cognac suede block-heel pump offering all-day stability with a refined pointed toe.",
    variants: [],
  },
  {
    id: "6",
    slug: "terra-low-top-sneaker",
    name: "Terra Low-Top Sneaker",
    category: "SNEAKERS",
    group: "shoes",
    priceKes: 750,
    tags: ["NEW"],
    image: "/images/terra-low-top-sneaker.webp",
    description:
      "Matte black calfskin sneaker accented with a cognac heel tab and cream cupsole.",
    variants: [],
  },
  {
    id: "7",
    slug: "juno-slouch-tote",
    name: "Juno Slouch Tote",
    category: "TOTES",
    group: "bags",
    priceKes: 650,
    tags: [],
    image: "/images/juno-slouch-tote.webp",
    description:
      "Supple chestnut leather shopper with a relaxed drape and spacious interior.",
    variants: [],
  },
  {
    id: "8",
    slug: "milo-mini-crossbody",
    name: "Milo Mini Crossbody",
    category: "CROSSBODY",
    group: "bags",
    priceKes: 790,
    tags: ["BESTSELLER"],
    image: "/images/milo-mini-crossbody.webp",
    description:
      "Curved espresso leather shoulder and crossbody bag finished with brushed brass hardware.",
    variants: [],
  },
];
