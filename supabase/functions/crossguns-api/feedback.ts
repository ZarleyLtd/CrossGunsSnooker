// Feedback reports: bugs and ideas sent from the site's report button, with what the reporter was
// looking at. Spec: cursor-sites-shared/feedback/FEEDBACK_REPORT.md (a port of ierne-snooker's port of Alex's
// feedback.ts onto this function's postgres.js connection and storage client).
//
// Reporters are player accounts (sessionToken). The Admin Mode PIN is not an account and can't
// report or review.
// Who may send: mayReport() (admin accounts only for now; keep in step with canReport() in
// assets/js/config/feedback-config.js).
// Who may see: the reporter sees their own reports, an admin account sees all of them.
// Table: crossguns.feedback_reports. Images: private bucket crossguns-feedback,
// <reportId>/<n>.<ext>, served through signed URLs.

import { ApiError, type PlayerActor, readPlayerSession } from "./accounts.ts";

// deno-lint-ignore no-explicit-any
type Sql = any;
// deno-lint-ignore no-explicit-any
type Storage = any;
type Data = Record<string, unknown>;

export const FEEDBACK_ACTIONS = new Set([
  "submitFeedback",
  "listFeedback",
  "getFeedback",
  "setFeedbackStatus",
  "editFeedback",
  "deleteFeedback",
]);

const BUCKET = "crossguns-feedback";
const KINDS = ["bug", "idea"] as const;
const STATUSES = ["new", "planned", "done", "declined", "duplicate"] as const;
const MAX_DESCRIPTION = 5000;
const MAX_PAGE_TEXT = 60_000;
const MAX_CONTEXT = 30_000;
const MAX_IMAGES = 3;
const MAX_IMAGE_BYTES = 1_048_576;
const MAX_PER_HOUR = 30;
const SIGNED_URL_TTL = 3600;
const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"];
/** Query parameters that may carry secrets; removed from the recorded URL. */
const SECRET_PARAMS = ["invite", "code", "token", "reset", "sessiontoken", "password"];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ReportRow = {
  id: string;
  account_id: string | null;
  reporter_handle: string;
  reporter_role: string;
  kind: string;
  description: string;
  page: string | null;
  url: string | null;
  app_version: string | null;
  context: Record<string, unknown> | null;
  page_text?: string | null;
  image_paths: string[] | null;
  status: string;
  review_note: string | null;
  plan_ref: string | null;
  duplicate_of: string | null;
  reviewed_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

/* ---------- helpers ---------- */

function str(v: unknown): string {
  return v == null ? "" : String(v).trim();
}

function optText(v: unknown, max: number): string | null {
  const s = str(v);
  return s ? s.slice(0, max) : null;
}

function iso(v: unknown): string | null {
  if (v == null || v === "") return null;
  const d = v instanceof Date ? v : new Date(String(v));
  return isNaN(d.getTime()) ? null : d.toISOString();
}

function uuidField(data: Data, key: string, label: string): string {
  const s = str(data[key]);
  if (!UUID_RE.test(s)) throw new ApiError(`${label} is not valid`);
  return s.toLowerCase();
}

function optUuid(v: unknown): string | null {
  const s = str(v);
  if (!s) return null;
  if (!UUID_RE.test(s)) throw new ApiError("Report ID is not valid");
  return s.toLowerCase();
}

function oneOf<T extends string>(v: unknown, list: readonly T[], label: string): T {
  const s = str(v).toLowerCase();
  if ((list as readonly string[]).includes(s)) return s as T;
  throw new ApiError(`${label} is not valid`);
}

function cleanUrl(raw: unknown): string | null {
  const s = str(raw).slice(0, 2000);
  if (!s) return null;
  try {
    const u = new URL(s);
    for (const key of [...u.searchParams.keys()]) {
      if (SECRET_PARAMS.includes(key.toLowerCase())) u.searchParams.delete(key);
    }
    return u.toString();
  } catch {
    return null;
  }
}

function decodeImage(base64: unknown, mimeType: unknown): { bytes: Uint8Array; mime: string } {
  const raw = str(base64).replace(/^data:[^,]+,/, "").replace(/\s/g, "");
  const mime = str(mimeType).toLowerCase() || "image/jpeg";
  if (!raw) throw new ApiError("A picture is empty");
  if (!IMAGE_MIMES.includes(mime)) throw new ApiError("Pictures must be JPEG, PNG or WebP");
  let bin: string;
  try {
    bin = atob(raw);
  } catch {
    throw new ApiError("A picture could not be read");
  }
  if (bin.length > MAX_IMAGE_BYTES) throw new ApiError("A picture is too large (1 MB at most)");
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { bytes, mime };
}

function extFor(mime: string): string {
  return mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
}

/* ---------- who ---------- */

/** Who may send a report. Admin accounts only for now. */
export function mayReport(actor: PlayerActor | null): boolean {
  return !!actor?.isAdmin;
}

function reporterRole(actor: PlayerActor): string {
  if (actor.isAdmin) return "admin";
  if (actor.isApprover) return "approver";
  return "player";
}

async function requireActor(sql: Sql, sessionToken: unknown): Promise<PlayerActor> {
  const actor = await readPlayerSession(sql, sessionToken);
  if (!actor) throw new ApiError("Connect with your account to send or see reports.", 401);
  return actor;
}

/** The reporter of this report, or an admin account. */
function requireReader(actor: PlayerActor, r: ReportRow): void {
  if (actor.isAdmin || (r.account_id && r.account_id === actor.accountId)) return;
  throw new ApiError("Report not found", 404);
}

function toReport(r: ReportRow, full: boolean) {
  const out: Record<string, unknown> = {
    id: r.id,
    reporterHandle: r.reporter_handle,
    reporterRole: r.reporter_role,
    kind: r.kind,
    description: r.description,
    page: r.page,
    url: r.url,
    appVersion: r.app_version,
    imageCount: (r.image_paths || []).length,
    status: r.status,
    reviewNote: r.review_note,
    planRef: r.plan_ref,
    duplicateOf: r.duplicate_of,
    reviewedAt: iso(r.reviewed_at),
    createdAt: iso(r.created_at),
    updatedAt: iso(r.updated_at),
  };
  if (full) {
    out.context = r.context || {};
    out.pageText = r.page_text ?? null;
  }
  return out;
}

async function loadReport(sql: Sql, id: string): Promise<ReportRow> {
  const rows = await sql`select * from crossguns.feedback_reports where id = ${id}::uuid`;
  if (!rows[0]) throw new ApiError("Report not found", 404);
  return rows[0] as ReportRow;
}

async function removeImages(storage: Storage, paths: string[]): Promise<void> {
  const clean = paths.filter(Boolean);
  if (!clean.length) return;
  const { error } = await storage.storage.from(BUCKET).remove(clean);
  if (error) console.warn("Failed to delete feedback picture(s):", error.message);
}

/* ---------- send ---------- */

async function submitFeedback(sql: Sql, storage: Storage, actor: PlayerActor, data: Data) {
  if (!mayReport(actor)) throw new ApiError("Only admin accounts can send reports for now.", 403);

  const kind = oneOf(data.kind, KINDS, "Kind");
  const description = str(data.description);
  if (!description) throw new ApiError("Describe the bug or idea");
  if (description.length > MAX_DESCRIPTION) {
    throw new ApiError(`The description is too long (${MAX_DESCRIPTION} characters at most)`);
  }

  const context = data.context && typeof data.context === "object" && !Array.isArray(data.context)
    ? { ...(data.context as Record<string, unknown>) }
    : {};
  if (JSON.stringify(context).length > MAX_CONTEXT) throw new ApiError("The captured details are too large");

  const imagesIn = Array.isArray(data.images) ? data.images : [];
  if (imagesIn.length > MAX_IMAGES) throw new ApiError(`${MAX_IMAGES} pictures at most`);
  const images = imagesIn.map((img) => {
    const o = (img && typeof img === "object" ? img : {}) as Data;
    return decodeImage(o.base64 ?? o.data, o.mimeType ?? o.mime);
  });

  const recent = await sql`
    select count(*)::int as n from crossguns.feedback_reports
     where account_id = ${actor.accountId}::uuid and created_at > now() - interval '1 hour'`;
  if ((recent[0]?.n ?? 0) >= MAX_PER_HOUR) {
    throw new ApiError("Too many reports in the last hour. Try again later.", 429);
  }

  const id = crypto.randomUUID();
  const paths: string[] = [];
  try {
    for (let i = 0; i < images.length; i++) {
      const img = images[i]!;
      const path = `${id}/${i + 1}.${extFor(img.mime)}`;
      const { error } = await storage.storage.from(BUCKET).upload(path, img.bytes, {
        contentType: img.mime,
        upsert: false,
      });
      if (error) throw new Error(`Picture upload failed: ${error.message}`);
      paths.push(path);
    }
    // Pass the object itself: sql.json stores a jsonb object (a string would be stored as a string).
    await sql`
      insert into crossguns.feedback_reports
        (id, account_id, reporter_handle, reporter_role, kind, description,
         page, url, app_version, context, page_text, image_paths)
      values
        (${id}::uuid, ${actor.accountId}::uuid, ${actor.handle}, ${reporterRole(actor)}, ${kind},
         ${description}, ${optText(data.page, 60)}, ${cleanUrl(data.url)},
         ${optText(data.appVersion, 60)}, ${sql.json(context)}, ${optText(data.pageText, MAX_PAGE_TEXT)},
         ${paths}::text[])`;
  } catch (err) {
    await removeImages(storage, paths).catch(() => {});
    throw err;
  }
  return { success: true, id };
}

/* ---------- read ---------- */

async function listFeedback(sql: Sql, actor: PlayerActor, data: Data) {
  const all = actor.isAdmin && !data.mine;
  const statusRaw = str(data.status).toLowerCase();
  const status = !statusRaw || statusRaw === "all" ? null : oneOf(statusRaw, STATUSES, "Status");
  const before = iso(data.before);
  const limitN = Math.min(Math.max(Number(data.limit) || 50, 1), 100);

  const mineOnly = all ? sql`true` : sql`f.account_id = ${actor.accountId}::uuid`;
  const rows = await sql`
    select f.id, f.account_id, f.reporter_handle, f.reporter_role, f.kind, f.description,
           f.page, f.url, f.app_version, f.context, f.image_paths, f.status, f.review_note,
           f.plan_ref, f.duplicate_of, f.reviewed_at, f.created_at, f.updated_at
      from crossguns.feedback_reports f
     where ${mineOnly}
       ${status ? sql`and f.status = ${status}` : sql``}
       ${before ? sql`and f.created_at < ${before}::timestamptz` : sql``}
     order by f.created_at desc
     limit ${limitN + 1}`;
  const counts = await sql`
    select f.status, count(*)::int as n from crossguns.feedback_reports f
     where ${mineOnly} group by f.status`;

  const page = (rows as ReportRow[]).slice(0, limitN);
  const countRows = counts as { status: string; n: number }[];
  return {
    success: true,
    reports: page.map((r) => toReport(r, false)),
    counts: Object.fromEntries(STATUSES.map((s) => [s, countRows.find((c) => c.status === s)?.n ?? 0])),
    nextBefore: rows.length > limitN ? iso(page[page.length - 1]!.created_at) : null,
    canReport: mayReport(actor),
    canReview: actor.isAdmin,
  };
}

function signedImages(storage: Storage, paths: string[]): Promise<{ url: string | null }[]> {
  return Promise.all(paths.map(async (p) => {
    const { data: signed, error } = await storage.storage.from(BUCKET).createSignedUrl(p, SIGNED_URL_TTL);
    if (error) console.warn("Failed to sign feedback picture:", error.message);
    return { url: signed?.signedUrl || null };
  }));
}

async function getFeedback(sql: Sql, storage: Storage, actor: PlayerActor, data: Data) {
  const r = await loadReport(sql, uuidField(data, "id", "Report"));
  requireReader(actor, r);
  const images = await signedImages(storage, r.image_paths || []);
  return { success: true, report: { ...toReport(r, true), images } };
}

/* ---------- review ---------- */

async function setFeedbackStatus(sql: Sql, actor: PlayerActor, data: Data) {
  if (!actor.isAdmin) throw new ApiError("Only an admin account can review reports.", 403);
  const id = uuidField(data, "id", "Report");
  const r = await loadReport(sql, id);
  const status = oneOf(data.status ?? r.status, STATUSES, "Status");
  const reviewNote = "reviewNote" in data ? optText(data.reviewNote, 2000) : r.review_note;
  const planRef = "planRef" in data ? optText(data.planRef, 300) : r.plan_ref;
  let duplicateOf = "duplicateOf" in data ? optUuid(data.duplicateOf) : r.duplicate_of;
  if (status !== "duplicate") duplicateOf = null;
  if (status === "duplicate") {
    if (!duplicateOf) throw new ApiError("Say which report this one duplicates");
    if (duplicateOf === id) throw new ApiError("A report can't duplicate itself");
    const other = await sql`select 1 from crossguns.feedback_reports where id = ${duplicateOf}::uuid`;
    if (!other.length) throw new ApiError("The report it duplicates was not found", 404);
  }
  await sql`
    update crossguns.feedback_reports
       set status = ${status}, review_note = ${reviewNote}, plan_ref = ${planRef},
           duplicate_of = ${duplicateOf}::uuid,
           reviewed_at = ${status === "new" ? null : sql`coalesce(reviewed_at, now())`},
           updated_at = now()
     where id = ${id}::uuid`;
  return { success: true, report: toReport(await loadReport(sql, id), false) };
}

/**
 * Correct a report's kind or text, replace its pictures with marked copies, or add pictures: the
 * reporter while it is new, an admin account at any status. images[]: { index (0-based in
 * image_paths), base64, mimeType } replaces; addImages[]: { base64, mimeType } adds, up to MAX_IMAGES.
 */
async function editFeedback(sql: Sql, storage: Storage, actor: PlayerActor, data: Data) {
  const r = await loadReport(sql, uuidField(data, "id", "Report"));
  requireReader(actor, r);
  if (!actor.isAdmin && r.status !== "new") {
    throw new ApiError("Only new reports can be edited by their reporter.", 409);
  }
  const kind = "kind" in data ? oneOf(data.kind, KINDS, "Kind") : r.kind;
  const description = "description" in data ? str(data.description) : r.description;
  if (!description) throw new ApiError("Describe the bug or idea");
  if (description.length > MAX_DESCRIPTION) {
    throw new ApiError(`The description is too long (${MAX_DESCRIPTION} characters at most)`);
  }
  const current = r.image_paths || [];
  const imagesIn = Array.isArray(data.images) ? data.images : [];
  const seen = new Set<number>();
  const replace = imagesIn.map((img) => {
    const o = (img && typeof img === "object" ? img : {}) as Data;
    const index = Number(o.index);
    if (!Number.isInteger(index) || index < 0 || index >= current.length || seen.has(index)) {
      throw new ApiError("That picture is not part of this report");
    }
    seen.add(index);
    return { index, ...decodeImage(o.base64 ?? o.data, o.mimeType ?? o.mime) };
  });
  const addIn = Array.isArray(data.addImages) ? data.addImages : [];
  if (current.length + addIn.length > MAX_IMAGES) throw new ApiError(`${MAX_IMAGES} pictures at most`);
  const add = addIn.map((img) => {
    const o = (img && typeof img === "object" ? img : {}) as Data;
    return decodeImage(o.base64 ?? o.data, o.mimeType ?? o.mime);
  });
  const put = async (path: string, img: { bytes: Uint8Array; mime: string }) => {
    const { error } = await storage.storage.from(BUCKET).upload(path, img.bytes, { contentType: img.mime, upsert: true });
    if (error) throw new Error(`Storage upload failed: ${error.message}`);
  };
  // A marked picture overwrites the stored one at <reportId>/<n>.<ext>; the unmarked original isn't kept.
  const paths = [...current];
  const old: string[] = [];
  for (const img of replace) {
    const path = `${r.id}/${img.index + 1}.${extFor(img.mime)}`;
    await put(path, img);
    if (paths[img.index] !== path) {
      old.push(paths[img.index]!);
      paths[img.index] = path;
    }
  }
  for (const img of add) {
    const path = `${r.id}/${paths.length + 1}.${extFor(img.mime)}`;
    await put(path, img);
    paths.push(path);
  }
  await sql`
    update crossguns.feedback_reports
       set kind = ${kind}, description = ${description}, image_paths = ${paths}::text[], updated_at = now()
     where id = ${r.id}::uuid`;
  await removeImages(storage, old).catch(() => {});
  const images = await signedImages(storage, paths);
  return { success: true, report: { ...toReport(await loadReport(sql, r.id), true), images } };
}

async function deleteFeedback(sql: Sql, storage: Storage, actor: PlayerActor, data: Data) {
  const r = await loadReport(sql, uuidField(data, "id", "Report"));
  requireReader(actor, r);
  if (!actor.isAdmin && r.status !== "new") {
    throw new ApiError("Only new reports can be deleted by their reporter.", 409);
  }
  await sql`delete from crossguns.feedback_reports where id = ${r.id}::uuid`;
  await removeImages(storage, r.image_paths || []).catch(() => {});
  return { success: true };
}

/* ---------- router ---------- */

/** Runs one feedback action. Throws ApiError for anything the user should see. */
export async function dispatchFeedback(
  sql: Sql,
  storage: Storage,
  action: string,
  sessionToken: unknown,
  data: Data,
): Promise<Record<string, unknown>> {
  const actor = await requireActor(sql, sessionToken);
  switch (action) {
    case "submitFeedback": return await submitFeedback(sql, storage, actor, data);
    case "listFeedback": return await listFeedback(sql, actor, data);
    case "getFeedback": return await getFeedback(sql, storage, actor, data);
    case "setFeedbackStatus": return await setFeedbackStatus(sql, actor, data);
    case "editFeedback": return await editFeedback(sql, storage, actor, data);
    case "deleteFeedback": return await deleteFeedback(sql, storage, actor, data);
    default: throw new ApiError(`Unknown action: ${action}`, 400);
  }
}
