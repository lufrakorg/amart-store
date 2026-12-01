import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const productsCollection = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/products" }),
  schema: z.object({
    name: z.string(),
    category: z.enum([
      "pantaloni",
      "maglie",
      "top",
      "abiti",
      "giacche",
      "accessori",
    ]),
    image: z.string().optional().nullable(),
    images: z
      .union([
        z.string(),
        z.array(z.string()),
        z.array(z.object({ image: z.string() })),
      ])
      .optional()
      .nullable(),
    sizes: z.string().optional().nullable().default(""),
    price: z.number(),
    badge: z.string().optional().nullable(),
    badgeType: z.enum(["default", "outline"]).optional().nullable(),
  }),
});

const lookbookCollection = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/lookbook" }),
  schema: z.object({
    items: z.array(
      z.object({
        num: z.string().optional().nullable(),
        title: z.string().optional().nullable(),
        image: z.string().optional().nullable(),
        alt: z.string().optional().default(""),
        slides: z
          .array(
            z.object({
              image: z.string(),
              title: z.string().optional().nullable(),
              alt: z.string().optional().default(""),
            })
          )
          .optional()
          .nullable(),
      })
    ),
    title: z.string().optional().nullable(),
    eyebrow: z.string().optional().nullable(),
    quoteBox: z
      .object({
        eyebrow: z.string().optional().nullable(),
        quote: z.string().optional().nullable(),
        description: z.string().optional().nullable(),
        ctaText: z.string().optional().nullable(),
        ctaLink: z.string().optional().nullable(),
      })
      .optional()
      .nullable(),
    instagram: z
      .object({
        label: z.string().optional().nullable(),
        url: z.string().optional().nullable(),
      })
      .optional()
      .nullable(),
  }),
});


export const collections = {
  products: productsCollection,
  lookbook: lookbookCollection,
};

