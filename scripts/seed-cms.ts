import { getPayload } from "payload";
import config from "../payload.config.ts";

type SeedArticle = {
  title: string;
  slug: string;
  category: "news" | "review" | "guide";
  excerpt: string;
  author: string;
  publishedAt: string;
  imageUrl: string;
  imageAlt: string;
  imageName: string;
  body: string;
};

const seedArticles: SeedArticle[] = [
  {
    title: "2024 BMW M3 Review",
    slug: "2024-bmw-m3-review",
    category: "review",
    excerpt:
      "The ultimate driving machine gets even better. Our review of the 2024 BMW M3 is here. Read more to find out what we think of the new M3. Is it worth the hype? ",
    author: "John Smith",
    publishedAt: "2024-06-15T09:00:00.000Z",
    imageUrl:
      "https://utfs.io/f/84aXfFFbF7G0eYpLkwPHJs6Viruw31flNKASm9MZDTnFEYat",
    imageAlt: "2024 BMW M3 review",
    imageName: "2024-bmw-m3-review.jpg",
    body: "The ultimate driving machine gets even better. Our review of the 2024 BMW M3 is here. Read more to find out what we think of the new M3. Is it worth the hype?",
  },
  {
    title: "Hybrid vehicle efficiency in Zimbabwe",
    slug: "hybrid-vehicle-efficiency-in-zimbabwe",
    category: "news",
    excerpt: "How hybrid vehicles are changing the game in Zimbabwe",
    author: "Sarah Johnson",
    publishedAt: "2024-10-20T09:00:00.000Z",
    imageUrl:
      "https://utfs.io/f/84aXfFFbF7G0AGIpr81F4ADrImbfYUOlc86a32eSKWEixvN0",
    imageAlt: "Hybrid vehicle efficiency in Zimbabwe",
    imageName: "hybrid-vehicle-efficiency.jpg",
    body: "How hybrid vehicles are changing the game in Zimbabwe",
  },
  {
    title: "New Toyota Hilux Launch",
    slug: "new-toyota-hilux-launch",
    category: "news",
    excerpt: "Toyota's beloved pickup gets a fresh update",
    author: "Mike Brown",
    publishedAt: "2024-12-13T09:00:00.000Z",
    imageUrl:
      "https://utfs.io/f/84aXfFFbF7G0hGBNQooJoaVLq0KUWs6xvwimzRND3ptgdlB4",
    imageAlt: "New Toyota Hilux launch",
    imageName: "new-toyota-hilux-launch.jpg",
    body: "Toyota's beloved pickup gets a fresh update",
  },
  {
    title: "Maintenance Tips for Your Car",
    slug: "maintenance-tips-for-your-car",
    category: "guide",
    excerpt: "Essential tips to keep your car running smoothly",
    author: "Tom Davis",
    publishedAt: "2024-11-03T09:00:00.000Z",
    imageUrl:
      "https://utfs.io/f/84aXfFFbF7G0YB2EBmcwb8A9K4a1cBH3RpVEvzWFMmyPkSOD",
    imageAlt: "Maintenance tips for your car",
    imageName: "maintenance-tips.jpg",
    body: "Essential tips to keep your car running smoothly",
  },
  {
    title: "How to Change Your Car's Oil",
    slug: "how-to-change-your-cars-oil",
    category: "guide",
    excerpt:
      "A step-by-step guide to changing your car's oil. You should change the car's oil regularly to keep it running smoothly.",
    author: "Lwazi Ncube",
    publishedAt: "2024-12-18T09:00:00.000Z",
    imageUrl:
      "https://utfs.io/f/84aXfFFbF7G0YB2EBmcwb8A9K4a1cBH3RpVEvzWFMmyPkSOD",
    imageAlt: "How to change your car's oil",
    imageName: "how-to-change-your-cars-oil.jpg",
    body: "A step-by-step guide to changing your car's oil. You should change the car's oil regularly to keep it running smoothly.",
  },
];

function richText(paragraphs: string[]) {
  return {
    root: {
      type: "root",
      format: "" as const,
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: paragraphs.map((text) => ({
        type: "paragraph",
        format: "" as const,
        indent: 0,
        version: 1,
        direction: "ltr" as const,
        textFormat: 0,
        textStyle: "",
        children: [
          {
            type: "text",
            detail: 0,
            format: 0,
            mode: "normal",
            style: "",
            text,
            version: 1,
          },
        ],
      })),
    },
  };
}

async function main() {
  const payload = await getPayload({ config });

  const existing = await payload.count({ collection: "articles" });

  if (existing.totalDocs > 0) {
    payload.logger.info(
      `Skipping seed: ${existing.totalDocs} article(s) already exist.`
    );
    return;
  }

  const mediaByUrl = new Map<string, number>();

  for (const article of seedArticles) {
    let mediaId = mediaByUrl.get(article.imageUrl);

    if (!mediaId) {
      payload.logger.info(`Downloading cover image for "${article.title}"...`);
      const response = await fetch(article.imageUrl);

      if (!response.ok) {
        throw new Error(
          `Failed to download ${article.imageUrl}: ${response.status}`
        );
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      const mimetype =
        response.headers.get("content-type")?.split(";")[0] || "image/jpeg";

      const media = await payload.create({
        collection: "media",
        data: {
          alt: article.imageAlt,
        },
        file: {
          data: buffer,
          mimetype,
          name: article.imageName,
          size: buffer.length,
        },
      });

      mediaId = media.id;
      mediaByUrl.set(article.imageUrl, mediaId);
    }

    await payload.create({
      collection: "articles",
      draft: false,
      data: {
        title: article.title,
        slug: article.slug,
        category: article.category,
        excerpt: article.excerpt,
        author: article.author,
        publishedAt: article.publishedAt,
        coverImage: mediaId,
        content: richText([article.body]),
        _status: "published",
      },
    });

    payload.logger.info(`Created article "${article.title}".`);
  }

  payload.logger.info("CMS seed complete.");
}

await main();
process.exit(0);
