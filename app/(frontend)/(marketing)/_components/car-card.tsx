import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatDistance, formatToUsd } from "@/lib/utils";
import { getPublicImageUrl } from "@/lib/storage";
import type { Car, CarImage } from "@/lib/db/schema";
import { Clock1, CogIcon, FuelIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type CarCardProps = {
  car: Car;
  carImages: CarImage[];
};

const CarCard = ({ car, carImages }: CarCardProps) => {
  const imageSrc = carImages[0]
    ? getPublicImageUrl(carImages[0].image_url)
    : "/images/featured_listings.svg";

  return (
    <Link href={`/cars/${car.id}`}>
      <Card className="shadow-lg overflow-hidden rounded-2xl w-full">
        <CardHeader className="p-0 ">
          <div className="aspect-video relative">
            <Image
              src={imageSrc}
              alt={`${car.year} ${car.make} ${car.model}`}
              className="w-full aspect-video object-cover"
              width={800}
              height={600}
            />
          </div>
        </CardHeader>
        <CardContent className="mt-4">
          <h2 className="text-lg text-gray-800">
            {car.year}{" "}
            <span className="font-semibold">
              {car.make} {car.model}
            </span>
          </h2>
          <p className="text-xl md:text-2xl text-accent font-extrabold italic">
            USD {formatToUsd(car.price)}
          </p>
          {/* list the features */}
          <div className="flex text-accent justify-between flex-wrap text-xs py-5">
            <span>
              <Clock1 size={16} className="inline-block mr-1" />
              {formatDistance(car.mileage!)}{" "}
            </span>
            <span className="capitalize">
              <CogIcon size={16} className="inline-block mr-1" />
              {car.transmission}
            </span>
            <span className="capitalize">
              <FuelIcon size={16} className="inline-block mr-1" />
              {car.engine_type}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};
export default CarCard;
