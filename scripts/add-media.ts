/**
 * scripts/add-media.ts — CLI ingestion & rights-management workflow.
 *
 * The ONLY path for adding/approving playable content (no public upload UI,
 * no client-trusted roles). Run on a trusted machine with database access.
 *
 * Subcommands:
 *   add-movie    --title --year --description --poster [--manifest <r2Key> | --ia <identifier>]
 *                 --license --evidence --source [--status APPROVED-STATUS] [--reviewer you@example]
 *   add-episode  --show <tvmazeShowId> --season --episode --tvmaze-episode <id> --title ...same asset flags
 *   approve      --id <mediaItemId> [--reviewer you@example] [--notes ...]
 *   reject       --id <mediaItemId> [--notes ...]
 *   expire       --id <mediaItemId> [--notes ...]
 *   disable      --id <mediaItemId>            (sets asset status ERROR; keeps rights record)
 *   enable       --id <mediaItemId>
 *   list         [--all]                       (approved only by default)
 *
 * Rights statuses: PENDING_REVIEW | PUBLIC_DOMAIN_VERIFIED | LICENSED | AUTHORIZED | REJECTED | EXPIRED
 * Nothing becomes playable without an approved status + a READY asset.
 */

import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
function flag(name: string): boolean {
  return process.argv.includes(`--${name}`);
}

const R2 = "R2";
const IA = "INTERNET_ARCHIVE";
const MOVIE = "MOVIE";
const EPISODE = "EPISODE";

function die(msg: string): never {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

async function upsertAsset(
  mediaItemId: string,
  provider: string,
  providerUid: string,
  durationSeconds: number,
) {
  await db.videoAsset.upsert({
    where: { provider_providerUid: { provider, providerUid } },
    create: { mediaItemId, provider, providerUid, status: "READY", durationSeconds, isPrimary: true },
    update: { mediaItemId, status: "READY", durationSeconds, isPrimary: true },
  });
  await db.videoAsset.updateMany({
    where: { mediaItemId, providerUid: { not: providerUid } },
    data: { isPrimary: false },
  });
}

async function upsertRights(mediaItemId: string, data: Record<string, unknown>) {
  await db.mediaRights.upsert({
    where: { mediaItemId },
    create: { mediaItemId, ...data },
    update: data,
  });
}

async function main() {
  const cmd = process.argv[2];
  if (!cmd || cmd === "help") {
    console.log("See the header of scripts/add-media.ts for usage.");
    return;
  }

  if (cmd === "list") {
    const items = await db.mediaItem.findMany({
      where: flag("all") ? {} : { rights: { status: { in: ["PUBLIC_DOMAIN_VERIFIED", "LICENSED", "AUTHORIZED"] } } },
      include: { rights: true, videoAssets: true },
      orderBy: { createdAt: "desc" },
    });
    for (const m of items) {
      const asset = m.videoAssets.find((a) => a.isPrimary) ?? m.videoAssets[0];
      console.log(
        `${m.id}  [${m.kind}] ${m.title}` +
          `\n    rights=${m.rights?.status ?? "none"} license="${m.rights?.licenseName ?? ""}"` +
          `\n    asset=${asset ? `${asset.provider}:${asset.providerUid} (${asset.status})` : "none"}`,
      );
    }
    console.log(`\n${items.length} item(s).`);
    return;
  }

  if (cmd === "add-movie" || cmd === "add-episode") {
    const title = arg("title");
    if (!title) die("--title is required");
    const manifest = arg("manifest");
    const iaId = arg("ia");
    if (!manifest && !iaId) die("Provide --manifest <r2Key> or --ia <internet-archive-identifier>");
    if (manifest && iaId) die("Provide either --manifest or --ia, not both.");

    const kind = cmd === "add-movie" ? MOVIE : EPISODE;
    const existing = await db.mediaItem.findFirst({
      where: { kind, title },
      include: { rights: true },
    });

    const base = {
      kind,
      title,
      description: arg("description") ?? "",
      posterUrl: arg("poster") ?? "",
      releaseYear: arg("year") ? Number(arg("year")) : null,
      ...(kind === EPISODE
        ? {
            tvmazeShowId: arg("show") ? Number(arg("show")) : null,
            tvmazeEpisodeId: arg("tvmaze-episode") ? Number(arg("tvmaze-episode")) : null,
            seasonNumber: arg("season") ? Number(arg("season")) : null,
            episodeNumber: arg("episode") ? Number(arg("episode")) : null,
          }
        : {}),
    };

    const media = existing
      ? await db.mediaItem.update({ where: { id: existing.id }, data: base })
      : await db.mediaItem.create({ data: base });

    await upsertAsset(media.id, manifest ? R2 : IA, manifest ?? iaId!, Number(arg("duration") ?? 0));

    const status = arg("status") ?? "PENDING_REVIEW";
    if (!["PENDING_REVIEW", "PUBLIC_DOMAIN_VERIFIED", "LICENSED", "AUTHORIZED", "REJECTED", "EXPIRED"].includes(status)) {
      die(`Unknown rights status "${status}".`);
    }
    const approved = ["PUBLIC_DOMAIN_VERIFIED", "LICENSED", "AUTHORIZED"].includes(status);
    await upsertRights(media.id, {
      status,
      licenseName: arg("license") ?? "",
      sourceUrl: arg("source") ?? (iaId ? `https://archive.org/details/${iaId}` : ""),
      evidenceUrl: arg("evidence") ?? "",
      verificationNotes: arg("notes") ?? "",
      verifiedBy: approved ? (arg("reviewer") ?? "cli") : "",
      verifiedAt: approved ? new Date() : null,
      reviewRequired: !approved,
    });

    console.log(
      `${existing ? "Updated" : "Created"} ${kind} ${title} → mediaItemId ${media.id}` +
        `\n  asset: ${manifest ? R2 : IA}:${manifest ?? iaId}  rights: ${status}` +
        (approved ? "\n  PLAYABLE once the catalogue cache refreshes (≤2 min)." : "\n  Not playable until approved (approve --id)."),
    );
    return;
  }

  // review/management commands
  const id = arg("id");
  if (["approve", "reject", "expire", "disable", "enable"].includes(cmd ?? "")) {
    if (!id) die(`--id <mediaItemId> is required for ${cmd}`);
    const media = await db.mediaItem.findUnique({ where: { id }, include: { rights: true } });
    if (!media) die(`No media item ${id}`);

    if (cmd === "disable" || cmd === "enable") {
      await db.videoAsset.updateMany({
        where: { mediaItemId: id },
        data: { status: cmd === "disable" ? "ERROR" : "READY" },
      });
      console.log(`✔ Asset(s) for ${media.title} set to ${cmd === "disable" ? "ERROR (unplayable)" : "READY"}.`);
      return;
    }

    const statusMap: Record<string, string> = {
      approve: "AUTHORIZED",
      reject: "REJECTED",
      expire: "EXPIRED",
    };
    const status = statusMap[cmd!]!;
    const approved = cmd === "approve";
    await upsertRights(id, {
      status,
      verifiedBy: approved ? (arg("reviewer") ?? "cli") : "",
      verifiedAt: approved ? new Date() : null,
      reviewRequired: !approved,
      ...(arg("notes") ? { verificationNotes: arg("notes")! } : {}),
    });
    console.log(`✔ ${media.title}: rights → ${status}${approved ? " (playable)" : " (blocked)"}`);
    return;
  }

  die(`Unknown subcommand "${cmd}". See the script header for usage.`);
}

main()
  .catch((err) => {
    console.error("CLI failed:", err);
    process.exitCode = 1;
  })
  .finally(() => void db.$disconnect());
