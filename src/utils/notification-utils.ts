/** Small helpers shared by the notification center. */

import { episodeLabel as baseEpisodeLabel } from "@/utils/format";

export { baseEpisodeLabel as episodeLabel };

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
