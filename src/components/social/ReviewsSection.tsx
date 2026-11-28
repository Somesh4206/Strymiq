"use client";

import { useCallback, useEffect, useState } from "react";
import { Flag, Heart, MessageCircle, Trash2, TriangleAlert } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { RatingStars } from "@/components/show/RatingStars";
import { apiGet, apiGetResult, apiPost } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { hashHref } from "@/hooks/useHashRoute";
import type { ReviewWithMeta } from "@/lib/types";
import { initials, timeAgo } from "@/utils/format";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const REPORT_REASONS = ["Spam or advertising", "Off-topic", "Harassment or hate", "Unmarked spoilers", "Other"];

/** Reviews + likes + threaded comments + spoiler handling + reporting. */
export function ReviewsSection({ showId, showName }: { showId: number; showName: string }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<ReviewWithMeta[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const { data, loading, refetch } = useFetch(
    useCallback(
      (signal: AbortSignal) =>
        apiGetResult<{ reviews: ReviewWithMeta[] }>(`${ENDPOINTS.reviews}?showId=${showId}`, { signal }),
      [showId],
    ),
    [showId],
  );

  useEffect(() => setReviews(data?.reviews ?? []), [data]);

  return (
    <section aria-labelledby="reviews-heading" className="space-y-6">
      <h2 id="reviews-heading" className="text-lg font-bold text-foreground md:text-xl">
        Community reviews
      </h2>

      {user ? (
        <ReviewForm showId={showId} showName={showName} existing={reviews.find((r) => r.userId === user.id)} onSaved={refetch} />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/60 p-5">
          <p className="text-sm text-muted-foreground">
            Sign in to review {showName} and see what others thought.
          </p>
          <Button asChild className="rounded-xl">
            <a href={hashHref("/auth")}>Sign in to review</a>
          </Button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4" role="status" aria-label="Loading reviews">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl border border-border bg-card/60" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card/40 p-6 text-sm text-muted-foreground">
          No reviews yet. Be the first to share your thoughts on {showName}.
        </p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review.id}>
              <ReviewCard
                review={review}
                showName={showName}
                expanded={expanded.has(review.id)}
                onToggleExpand={() =>
                  setExpanded((prev) => {
                    const next = new Set(prev);
                    if (next.has(review.id)) next.delete(review.id);
                    else next.add(review.id);
                    return next;
                  })
                }
                onChange={(patched) =>
                  setReviews((prev) => prev.map((r) => (r.id === patched.id ? patched : r)))
                }
                onDeleted={() => setReviews((prev) => prev.filter((r) => r.id !== review.id))}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------------- Review form (create or update own) ---------------- */

function ReviewForm({
  showId,
  showName,
  existing,
  onSaved,
}: {
  showId: number;
  showName: string;
  existing?: ReviewWithMeta;
  onSaved: () => void;
}) {
  const [rating, setRating] = useState<number | null>(existing?.rating ?? null);
  const [text, setText] = useState(existing?.text ?? "");
  const [spoiler, setSpoiler] = useState(existing?.spoiler ?? false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!rating) {
      toast.error("Pick a star rating first (1–5).");
      return;
    }
    if (text.trim().length < 3) {
      toast.error("Write at least a few words.");
      return;
    }
    setBusy(true);
    try {
      await apiPost(ENDPOINTS.reviews, {
        action: "save",
        showId,
        rating,
        text,
        spoiler,
      });
      toast.success(existing ? "Review updated" : "Review published");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save the review.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground">
        {existing ? "Update your review" : `Review ${showName}`}
      </h3>
      <div className="mt-3">
        <Label className="mb-2 block text-xs text-muted-foreground">Your rating</Label>
        <RatingStars value={rating} onChange={setRating} size="lg" />
      </div>
      <div className="mt-4">
        <Label htmlFor="review-text" className="mb-2 block text-xs text-muted-foreground">
          {existing ? "Edit your" : "Your"} review
        </Label>
        <Textarea
          id="review-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          maxLength={4000}
          placeholder="What worked, what didn't — no piracy links, be kind."
          className="rounded-xl"
        />
        <p className="mt-1 text-right text-xs text-muted-foreground">{text.length}/4000</p>
      </div>
      <div className="mt-3 flex items-center justify-between gap-4">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={spoiler} onCheckedChange={setSpoiler} aria-label="Mark review as spoiler" />
          Contains spoilers
        </label>
        <Button onClick={submit} disabled={busy} className="rounded-xl">
          {busy ? "Saving…" : existing ? "Update review" : "Publish review"}
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Single review card ---------------- */

function ReviewCard({
  review,
  showName,
  expanded,
  onToggleExpand,
  onChange,
  onDeleted,
}: {
  review: ReviewWithMeta;
  showName: string;
  expanded: boolean;
  onToggleExpand: () => void;
  onChange: (patched: ReviewWithMeta) => void;
  onDeleted: () => void;
}) {
  const { user } = useAuth();
  const [revealed, setRevealed] = useState(!review.spoiler);
  const [reportOpen, setReportOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const like = async () => {
    setBusy(true);
    try {
      const res = await apiPost<{ liked: boolean }>(ENDPOINTS.reviews, {
        action: "like",
        reviewId: review.id,
      });
      onChange({
        ...review,
        likedByMe: res.liked,
        likeCount: review.likeCount + (res.liked ? 1 : -1),
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't record the like.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await apiPost(ENDPOINTS.reviews, { action: "delete", reviewId: review.id });
      toast("Review deleted");
      onDeleted();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't delete the review.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="rounded-2xl border border-border bg-card p-4 md:p-5">
      <header className="flex items-start gap-3">
        <a href={hashHref(`/user/${review.userId}`)} className="shrink-0" aria-label={`${review.username}'s profile`}>
          <Avatar className="size-10 border border-border">
            {review.avatarUrl ? <AvatarImage src={review.avatarUrl} alt={review.username} /> : null}
            <AvatarFallback className="bg-primary/20 text-sm font-bold text-primary">
              {initials(review.username)}
            </AvatarFallback>
          </Avatar>
        </a>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <a
              href={hashHref(`/user/${review.userId}`)}
              className="text-sm font-semibold text-foreground hover:text-primary"
            >
              {review.username}
            </a>
            <span className="text-xs text-muted-foreground">{timeAgo(review.createdAt)}</span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <RatingStars value={review.rating} size="sm" />
            {review.spoiler ? (
              <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
                Spoiler
              </span>
            ) : null}
          </div>
        </div>
      </header>

      <div className="mt-3">
        {revealed ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">{review.text}</p>
        ) : (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="w-full rounded-xl border border-dashed border-amber-500/40 bg-amber-500/5 px-4 py-3 text-left text-sm text-amber-200/80 transition hover:bg-amber-500/10"
          >
            <TriangleAlert className="mr-1.5 inline size-4" aria-hidden />
            This review contains spoilers for {showName}. Click to reveal.
          </button>
        )}
      </div>

      <footer className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={like}
          disabled={busy || !user}
          aria-pressed={review.likedByMe}
          className={cn(
            "gap-1.5 rounded-lg",
            review.likedByMe && "border-primary/50 bg-primary/15 text-primary",
          )}
          title={user ? "Like this review" : "Sign in to like reviews"}
        >
          <Heart className={cn("size-3.5", review.likedByMe && "fill-primary")} aria-hidden />
          {review.likeCount}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onToggleExpand}
          className="gap-1.5 rounded-lg"
          aria-expanded={expanded}
        >
          <MessageCircle className="size-3.5" aria-hidden />
          {review.commentCount} comment{review.commentCount === 1 ? "" : "s"}
        </Button>
        <div className="flex-1" />
        {user && user.id !== review.userId ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setReportOpen(true)}
            aria-label="Report this review"
            className="rounded-lg text-muted-foreground"
          >
            <Flag className="size-3.5" aria-hidden />
          </Button>
        ) : null}
        {user?.id === review.userId ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={remove}
            disabled={busy}
            aria-label="Delete your review"
            className="rounded-lg text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3.5" aria-hidden />
          </Button>
        ) : null}
      </footer>

      {expanded ? <CommentsSection reviewId={review.id} /> : null}

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        targetType="review"
        targetId={review.id}
      />
    </article>
  );
}

/* ---------------- Comments ---------------- */

interface CommentDto {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string;
  text: string;
  createdAt: string;
}

function CommentsSection({ reviewId }: { reviewId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentDto[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiGet<{ reviews: (ReviewWithMeta & { comments?: CommentDto[] })[] }>(
        `${ENDPOINTS.reviews}?reviewId=${reviewId}`,
      );
      setComments(res.reviews[0]?.comments ?? []);
    } catch {
      setComments([]);
    }
  }, [reviewId]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      await apiPost(ENDPOINTS.reviews, { action: "comment", reviewId, text });
      setText("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't post the comment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 space-y-3 border-t border-border/60 pt-4">
      {comments === null ? (
        <p className="text-xs text-muted-foreground">Loading comments…</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-muted-foreground">No comments yet.</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li key={comment.id} className="flex gap-2.5">
              <Avatar className="size-7 border border-border">
                {comment.avatarUrl ? <AvatarImage src={comment.avatarUrl} alt={comment.username} /> : null}
                <AvatarFallback className="bg-muted text-[10px] font-bold">
                  {initials(comment.username)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 rounded-xl bg-muted/50 px-3 py-2">
                <p className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-foreground">{comment.username}</span>
                  <span className="text-muted-foreground">{timeAgo(comment.createdAt)}</span>
                </p>
                <p className="mt-0.5 whitespace-pre-line text-sm text-foreground/90">{comment.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {user ? (
        <div className="flex gap-2">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={1}
            maxLength={1000}
            placeholder="Add a comment…"
            aria-label="Add a comment"
            className="min-h-9 rounded-xl"
          />
          <Button size="sm" onClick={submit} disabled={busy || !text.trim()} className="rounded-xl">
            Reply
          </Button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          <a href={hashHref("/auth")} className="text-primary hover:underline">Sign in</a> to join the conversation.
        </p>
      )}
    </div>
  );
}

/* ---------------- Report dialog (shared) ---------------- */

export function ReportDialog({
  open,
  onOpenChange,
  targetType,
  targetId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetType: "review" | "comment" | "list";
  targetId: string;
}) {
  const { user } = useAuth();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await apiPost(ENDPOINTS.reports, { targetType, targetId, reason });
      toast.success("Report submitted — thank you for keeping Strymiq friendly.");
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't submit the report.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flag className="size-5 text-primary" aria-hidden /> Report content
          </DialogTitle>
          <DialogDescription>
            Help us moderate. Content is automatically hidden after multiple reports.
          </DialogDescription>
        </DialogHeader>

        {user ? (
          <>
            <RadioGroup value={reason} onValueChange={setReason} className="gap-2">
              {REPORT_REASONS.map((r) => (
                <label
                  key={r}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 py-2 text-sm transition-colors has-[button[data-state=checked]]:border-primary/50"
                >
                  <RadioGroupItem value={r} />
                  {r}
                </label>
              ))}
            </RadioGroup>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button onClick={submit} disabled={busy} className="rounded-xl">
                {busy ? "Sending…" : "Submit report"}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              You need an account to report content — this prevents report abuse.
            </p>
            <Button asChild className="w-full rounded-xl">
              <a href={hashHref("/auth")}>Sign in</a>
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
