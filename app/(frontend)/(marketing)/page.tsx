import { Suspense } from "react";
import AboutSimukuza from "./_components/about-simukuza";
import BuyingEssentials from "./_components/buying-essentials";
import CarHelp from "./_components/car-help";
import CustomerPromise from "./_components/customer-promise";
import {
  FeaturedCars,
  FeaturedCarsHeader,
  FeaturedCarsSkeleton,
} from "./_components/featured-cars";
import HomepageHero from "./_components/homepage-hero";
import LatestNews from "./_components/latest-news";

export default function Home() {
  return (
    <div>
      <HomepageHero />
      <section className="mx-auto max-w-7xl px-4 py-8">
        <FeaturedCarsHeader />
        <Suspense fallback={<FeaturedCarsSkeleton />}>
          <FeaturedCars />
        </Suspense>
      </section>
      <CustomerPromise />
      <BuyingEssentials />
      <LatestNews />
      <CarHelp />
      <AboutSimukuza />
    </div>
  );
}
