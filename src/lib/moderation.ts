import "server-only";
import { db } from "@/lib/db";

/** Reports needed before user content is automatically hidden. */
export const HIDE_THRESHOLD = 3;

/**
 * Report-driven moderation: auto-hides reviews/comments once enough
 * distinct users report them. Authors can never see hidden content again
 * through the public endpoints.
 */
export async function maybeAutoHide(targetType: "review" | "comment" | "list", targetId: string) {
  if (targetType === "list") return; // lists are moderated manually
  const count = await db.report.count({ where: { targetType, targetId } });
  if (count >= HIDE_THRESHOLD) {
    if (targetType === "review") {
      await db.review.updateMany({ where: { id: targetId }, data: { hidden: true } });
    } else if (targetType === "comment") {
      await db.reviewComment.updateMany({ where: { id: targetId }, data: { hidden: true } });
    }
  }
}
