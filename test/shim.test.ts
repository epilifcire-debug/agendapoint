// Teste do cliente do banco (mesma forma do supabase-js) contra um Postgres local.
// Uso: DATABASE_URL=... npx vite-node --config test/vite.test.config.ts test/shim.test.ts
import assert from "node:assert/strict";
import { createDbClient } from "@/server/pgClient.server";
import { getSql } from "@/server/pg.server";

const db = createDbClient() as any;
const sql = await getSql();
await sql.unsafe("TRUNCATE usuarios, arquivos CASCADE");

// Contas
const a = await db.auth.admin.createUser({ email: "Master@Teste.dev", password: "senha12345", email_confirm: true, user_metadata: { full_name: "Master" }, app_metadata: { must_change_password: true } });
assert.equal(a.error, null); assert.equal(a.data.user.email, "master@teste.dev");
const dup = await db.auth.admin.createUser({ email: "master@teste.dev", password: "x12345678" });
assert.match(dup.error.message, /already been registered/);
const p = await db.auth.admin.createUser({ email: "prod@login.agendapoint.efcsys.com", password: "senha12345", user_metadata: { full_name: "Produtor", contact_email: "prod@gmail.com" } });
const master = a.data.user.id, prod = p.data.user.id;
const prof = await db.from("profiles").select("id, contact_email").eq("id", master).maybeSingle();
assert.equal(prof.data.contact_email, "master@teste.dev");
await db.from("user_roles").insert([{ user_id: master, role: "admin_master" }, { user_id: prod, role: "admin_producer" }]);
const roles = await db.from("user_roles").select("user_id, role").in("role", ["admin_master", "admin_producer"]);
assert.equal(roles.data.length, 2);
const list = await db.auth.admin.listUsers({ page: 1, perPage: 1 });
assert.equal(list.data.users.length, 1); assert.equal(list.data.total, 2);
const up = await db.auth.admin.updateUserById(prod, { ban_duration: "876000h" });
assert.ok(up.data.user.banned_until);
const un = await db.auth.admin.updateUserById(prod, { ban_duration: "none", app_metadata: { must_change_password: true } });
assert.equal(un.data.user.banned_until, null); assert.equal(un.data.user.app_metadata.must_change_password, true);

// Artistas, shows e galeria
const ins = await db.from("managed_artists").insert({ artist_name: "Bruninho", slug: "bruninho", owner_admin_id: master, producer_id: prod, other_links: [{ label: "x", url: "https://x" }] }).select("id").single();
assert.equal(ins.error, null);
const artistId = ins.data.id;
const dupSlug = await db.from("managed_artists").insert({ artist_name: "B2", slug: "bruninho", owner_admin_id: master }).select("id").single();
assert.equal(dupSlug.error.code, "23505");
const ev = await db.from("managed_artist_events").insert({ artist_id: artistId, owner_admin_id: prod, title: "Show", slug: "show", starts_at: "2026-12-27T23:00:00.000Z", is_published: true, created_by: prod }).select("id").single();
assert.equal(ev.error, null);
const evRow = await db.from("managed_artist_events").select("*").eq("id", ev.data.id).maybeSingle();
assert.equal(evRow.data.owner_admin_id, master, "gatilho copia o dono do artista");
assert.equal(evRow.data.starts_at, "2026-12-27T23:00:00.000Z");
const range = await db.from("managed_artist_events").select("id, title").in("artist_id", [artistId]).eq("is_published", true).gte("starts_at", "2026-12-01T00:00:00Z").lt("starts_at", "2027-01-01T00:00:00Z").order("starts_at");
assert.equal(range.data.length, 1);
const upd = await db.from("managed_artists").update({ status: "published" }).eq("id", artistId).eq("owner_admin_id", master).select("id").maybeSingle();
assert.equal(upd.data.id, artistId);
const updNone = await db.from("managed_artists").update({ status: "hidden" }).eq("id", artistId).eq("owner_admin_id", prod).select("id").maybeSingle();
assert.equal(updNone.data, null);
const art = await db.from("managed_artists").select("*").eq("slug", "bruninho").maybeSingle();
assert.deepEqual(art.data.other_links, [{ label: "x", url: "https://x" }]);
const notNull = await db.from("managed_artists").select("producer_id").not("producer_id", "is", null);
assert.equal(notNull.data.length, 1);
const media = await db.from("managed_artist_media").insert({ artist_id: artistId, owner_admin_id: master, kind: "image", storage_path: `managed/${master}/${artistId}/gallery-1.jpg` });
assert.equal(media.error, null); assert.equal(media.data, null);

// Compartilhar agenda (uuid[]), upsert
const share = await db.from("agenda_shares").insert({ token: "tok123", admin_id: master, month: 11, year: 2026, artist_ids: [artistId] }).select("*").single();
assert.deepEqual(share.data.artist_ids, [artistId]);
const contains = await db.from("agenda_shares").select("id").contains("artist_ids", [artistId]);
assert.equal(contains.data.length, 1);
const ups1 = await db.from("admin_agenda_access").upsert({ owner_user_id: master, viewer_user_id: prod }, { onConflict: "owner_user_id,viewer_user_id" });
const ups2 = await db.from("admin_agenda_access").upsert({ owner_user_id: master, viewer_user_id: prod }, { onConflict: "owner_user_id,viewer_user_id" });
assert.equal(ups1.error, null); assert.equal(ups2.error, null);
const prU = await db.from("profiles").upsert({ id: master, artist_name: "Eric", updated_at: new Date().toISOString() }, { onConflict: "id" }).select().single();
assert.equal(prU.data.artist_name, "Eric");
const one = await db.from("managed_artists").select("id").eq("slug", "nao-existe").single();
assert.equal(one.error.code, "PGRST116");
const lim = await db.from("agenda_shares").select("*").eq("admin_id", master).order("created_at", { ascending: false }).limit(100);
assert.equal(lim.data.length, 1);
const inEmpty = await db.from("profiles").select("id").in("id", []);
assert.deepEqual(inEmpty.data, []);

// Arquivos
const store = db.storage.from("avatars");
const upl = await store.upload(`${master}/avatar-1.png`, new Uint8Array([1, 2, 3]), { contentType: "image/png" });
assert.equal(upl.error, null);
const ls = await store.list(master, { search: "avatar-1" });
assert.equal(ls.data.length, 1); assert.equal(ls.data[0].name, "avatar-1.png");
const su = await store.createSignedUrls([`${master}/avatar-1.png`], 3600);
assert.match(su.data[0].signedUrl, /^\/api\/arquivos\/avatars\//);
await store.remove([`${master}/avatar-1.png`]);
assert.equal((await store.list(master)).data.length, 0);

// Cascatas
const del = await db.from("managed_artists").delete().eq("id", artistId).select("id").maybeSingle();
assert.equal(del.data.id, artistId);
assert.equal((await db.from("managed_artist_events").select("id")).data.length, 0);
await db.auth.admin.deleteUser(prod);
assert.equal((await db.from("user_roles").select("id").eq("user_id", prod)).data.length, 0);

console.log("shim ok");
const chk = await db.from("managed_artists").insert({ artist_name: "Z", slug: "z", owner_admin_id: master, show_booking_contact: false }).select("id, show_booking_contact, other_links").single();
assert.equal(chk.data.show_booking_contact, false); assert.deepEqual(chk.data.other_links, []);
const e2 = await db.from("managed_artist_events").insert({ artist_id: chk.data.id, owner_admin_id: master, title: "T", slug: "t", starts_at: new Date("2027-01-02T01:00:00Z"), is_published: true }).select("is_published").single();
if (e2.error) console.log(e2.error);
assert.equal(e2.data.is_published, true);
console.log("tipos ok");
await sql.end();
