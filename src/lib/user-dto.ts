import "server-only";
import type { User } from "@prisma/client";
import type { AuthUser, UserPrefs } from "@/lib/types";

export const DEFAULT_PREFS: UserPrefs = {
  favoriteGenres: [],
  excludedGenres: [],
  preferredLanguage: "",
  minRating: 0,
  onlyCompleted: false,
  notifications: { newEpisodes: true, premieres: true, email: false },
};

/** Serializes a Prisma User into the public AuthUser DTO. */
export function toAuthUser(user: User): AuthUser {
  let prefs: UserPrefs = DEFAULT_PREFS;
  try {
    const parsed = JSON.parse(user.prefsJson || "{}") as Partial<UserPrefs>;
    prefs = {
      favoriteGenres: Array.isArray(parsed.favoriteGenres) ? parsed.favoriteGenres : [],
      excludedGenres: Array.isArray(parsed.excludedGenres) ? parsed.excludedGenres : [],
      preferredLanguage: typeof parsed.preferredLanguage === "string" ? parsed.preferredLanguage : "",
      minRating: typeof parsed.minRating === "number" ? parsed.minRating : 0,
      onlyCompleted: parsed.onlyCompleted === true,
      notifications: {
        newEpisodes: parsed.notifications?.newEpisodes !== false,
        premieres: parsed.notifications?.premieres !== false,
        email: parsed.notifications?.email === true,
      },
    };
  } catch {
    prefs = DEFAULT_PREFS;
  }

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    isPublic: user.isPublic,
    createdAt: user.createdAt.toISOString(),
    prefs,
  };
}

/** Compact public profile (no email). */
export function toPublicUser(user: User) {
  return {
    id: user.id,
    username: user.username,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    isPublic: user.isPublic,
    createdAt: user.createdAt.toISOString(),
  };
}
