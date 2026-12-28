import { cacheLife } from "next/cache";
import { formatDistance } from "date-fns";

export async function RelativeTime({ date }: { date: string }) {
  "use cache";
  cacheLife("days");

  return <>{formatDistance(new Date(date), new Date())} ago</>;
}
