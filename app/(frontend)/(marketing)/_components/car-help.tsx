import Image from "next/image";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { getArticles } from "@/lib/cms/articles";
import { getMediaAlt, getMediaUrl } from "@/lib/cms/media";
import { RelativeTime } from "./relative-time";

const CarHelp = async () => {
  const helpItems = await getArticles({ categories: ["guide"], limit: 3 });

  if (helpItems.length === 0) {
    return null;
  }

  const [featured, ...rest] = helpItems;
  const sideItems = rest.slice(0, 2);
  const featuredImage = getMediaUrl(featured.coverImage, "hero");

  return (
    <div className="py-6">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-row-reverse justify-start mb-4 relative">
          <Image alt="Feature Articles" src="/images/featured_article.svg" className="w-full object-cover" width={1920} height={40} />
          <div className="hidden md:flex absolute top-12 left-0 ">
            <div className="flex w-full justify-start">
              <h2 className="text-md md:text-3xl text-slate-500 font-extralight text-balance">
                Car{" "}
                <span className="italic text-accent font-extrabold">
                  Help &amp; Advice
                </span>
              </h2>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2 mt-2 gap-6">
          <div className="bg-white rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 row-span-2 col-span-2 @container">
            <Link href={`/articles/${featured.slug}`}>
              <div className="relative aspect-video bg-gray-200">
                {featuredImage ? (
                  <Image
                    width={1000}
                    height={1000}
                    src={featuredImage}
                    alt={getMediaAlt(featured.coverImage, featured.title)}
                    className="object-cover w-full rounded-lg @md:aspect-video"
                  />
                ) : null}
              </div>
              <div className="@md:p-6 hidden @md:block">
                <h3 className="text-xl font-semibold mb-2">
                  {featured.title}
                </h3>
                <p className="text-gray-600 font-medium text-lg mb-4">
                  {featured.excerpt}
                </p>
                <div className="flex items-center justify-between text-sm text-accent">
                  <p className="font-medium ">
                    <span className="text-accent">
                      <RelativeTime date={featured.publishedAt} />
                    </span>{" "}
                    | <span className="">{featured.author}</span>{" "}
                  </p>
                </div>
              </div>
            </Link>
          </div>
          <div className="col-span-1 row-span-2 flex flex-col gap-6">
            {sideItems.map((item) => {
              const imageUrl = getMediaUrl(item.coverImage, "card");

              return (
                <Link
                  key={item.id}
                  href={`/articles/${item.slug}`}
                  className="bg-white rounded-lg group overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 @container"
                >
                  <div className="relative h-full bg-gray-200 ">
                    {imageUrl ? (
                      <Image
                        width={1000}
                        height={1000}
                        src={imageUrl}
                        alt={getMediaAlt(item.coverImage, item.title)}
                        className="object-cover w-full aspect-video h-full rounded-lg"
                      />
                    ) : (
                      <div className="aspect-video w-full" />
                    )}
                    <div className="hidden group-hover:absolute group-hover:bg-slate-600/15 transition-all duration-150 inset-0 group-hover:flex justify-start items-end py-2">
                      <div className="bg-accent-foreground text-white px-4 py-2 rounded-r-2xl">
                        <p>{item.title}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
            <Separator className="w-full mb-3 text-accent bg-accent" />
            <div>
              <Link
                href="/services/ratings"
                className="text-accent font-semibold hover:text-accent-foreground text-xl md:text-2xl"
                aria-description="More News & Reviews"
              >
                <span className="text-black">More</span> News &amp; Reviews
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarHelp;
