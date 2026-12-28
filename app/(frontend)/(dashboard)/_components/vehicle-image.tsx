/* eslint-disable @next/next/no-img-element */
import { getPublicImageUrl } from "@/lib/storage";

const VehicleImage = ({ path }: { path: string }) => {
  return (
    <div>
      <img
        src={getPublicImageUrl(path)}
        alt="Vehicle Image"
        className="w-full object-cover aspect-square"
      />
    </div>
  );
};
export default VehicleImage;
