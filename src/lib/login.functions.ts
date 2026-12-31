import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

const FAIL = "Wrong Login Details.";

// The Email Stays On The Server So Nobody Can Look Up Another User's Email.
export const loginWithId = createServerFn({ method: "POST" })
  .inputValidator((d: { id: string; password: string }) => ({ id: String(d.id).trim().slice(0, 200), password: String(d.password).slice(0, 200) }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let emails: string[] = [];
    if (data.id.includes("@")) emails = [data.id];
    else {
      const phone = data.id.replace(/[\s-]/g, "");
      let ids: string[] = [];
      if (/^\+?[0-9]{7,15}$/.test(phone)) {
        const { data: rows } = await supabaseAdmin.from("account_contacts").select("user_id").eq("phone", phone).limit(3);
        ids = (rows ?? []).map((r) => r.user_id);
      }
      if (!ids.length && /^[a-zA-Z0-9_]{3,40}$/.test(data.id)) {
        const { data: rows } = await supabaseAdmin.from("profiles").select("id").ilike("username", data.id.replace(/_/g, "\\_")).limit(1);
        ids = (rows ?? []).map((r) => r.id);
      }
      for (const id of ids) {
        const { data: found } = await supabaseAdmin.auth.admin.getUserById(id);
        if (found.user?.email) emails.push(found.user.email);
      }
    }
    for (const email of emails) {
      const client = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!, { auth: { persistSession: false } });
      const { data: result } = await client.auth.signInWithPassword({ email, password: data.password });
      if (result.session) return { access_token: result.session.access_token, refresh_token: result.session.refresh_token };
    }
    throw new Error(FAIL);
  });


const PIN_FAIL = "The Login Details Are Incorrect Or Temporarily Unavailable.";

export const setLoginPin = createServerFn({ method: "POST" })
  .inputValidator((d: { currentPassword: string; pin: string }) => ({
    currentPassword: String(d.currentPassword).slice(0, 200),
    pin: String(d.pin),
  }))
  .handler(async ({ data }) => {
    if (!/^\\d{6}$/.test(data.pin)) throw new Error("Your Login PIN Must Contain Exactly 6 Digits.");
    if (!data.currentPassword) throw new Error("Enter Your Current Password To Confirm This Change.");
    const { auth } = await import("./community.server");
    const current = await auth();
    if (!current.user.email) throw new Error("A Confirmed Email Address Is Required To Set A Login PIN.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const verifier = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!, { auth: { persistSession: false } });
    const { data: verified, error } = await verifier.auth.signInWithPassword({ email: current.user.email, password: data.currentPassword });
    if (error || !verified.user || verified.user.id !== current.id) throw new Error("Your Current Password Is Incorrect.");
    const { randomBytes, scryptSync } = await import("node:crypto");
    const salt = randomBytes(16).toString("hex");
    const { error: saveError } = await supabaseAdmin.from("account_login_pins").upsert({
      user_id: current.id, pin_salt: salt, pin_hash: scryptSync(data.pin, salt, 64).toString("hex"), failed_attempts: 0, locked_until: null, updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });
    if (saveError) throw new Error("Your Login PIN Could Not Be Saved.");
    return { ok: true };
  });

export const loginWithPin = createServerFn({ method: "POST" })
  .inputValidator((d: { id: string; pin: string }) => ({ id: String(d.id).trim().slice(0, 200), pin: String(d.pin) }))
  .handler(async ({ data }) => {
    if (!/^\\d{6}$/.test(data.pin)) throw new Error(PIN_FAIL);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let userId: string | undefined;
    let email: string | undefined;
    if (data.id.includes("@")) {
      const target = data.id.trim().toLowerCase();
      for (let page = 1; page <= 100; page++) {
        const { data: batch, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) break;
        const found = batch.users.find(user => user.email?.toLowerCase() === target);
        if (found) { userId = found.id; email = found.email ?? undefined; break; }
        if (batch.users.length < 1000) break;
      }
    } else {
      const phone = data.id.replace(/[\\s-]/g, "");
      if (/^\\+?[0-9]{7,15}$/.test(phone)) {
        const { data: rows } = await supabaseAdmin.from("account_contacts").select("user_id").eq("phone", phone).limit(1);
        userId = rows?.[0]?.user_id;
      }
      if (!userId && /^[a-zA-Z0-9_]{3,40}$/.test(data.id)) {
        const { data: rows } = await supabaseAdmin.from("profiles").select("id").ilike("username", data.id.replace(/_/g, "\\\\_")).limit(1);
        userId = rows?.[0]?.id;
      }
      if (userId) {
        const { data: found } = await supabaseAdmin.auth.admin.getUserById(userId);
        email = found.user?.email ?? undefined;
      }
    }
    if (!userId || !email) throw new Error(PIN_FAIL);
    const { data: record } = await supabaseAdmin.from("account_login_pins").select("pin_salt,pin_hash,failed_attempts,locked_until").eq("user_id", userId).maybeSingle();
    if (!record) throw new Error(PIN_FAIL);
    const now = Date.now();
    if (record.locked_until && Date.parse(record.locked_until) > now) throw new Error(PIN_FAIL);
    const { scryptSync, timingSafeEqual } = await import("node:crypto");
    const actual = Buffer.from(scryptSync(data.pin, record.pin_salt, 64).toString("hex"), "hex");
    const expected = Buffer.from(record.pin_hash, "hex");
    const valid = actual.length === expected.length && timingSafeEqual(actual, expected);
    if (!valid) {
      const failures = (record.failed_attempts ?? 0) + 1;
      await supabaseAdmin.from("account_login_pins").update({
        failed_attempts: Math.min(failures, 5),
        locked_until: failures >= 5 ? new Date(now + 30 * 60 * 1000).toISOString() : null
      }).eq("user_id", userId);
      throw new Error(PIN_FAIL);
    }
    await supabaseAdmin.from("account_login_pins").update({ failed_attempts: 0, locked_until: null }).eq("user_id", userId);
    const { data: link, error } = await supabaseAdmin.auth.admin.generateLink({ type: "magiclink", email });
    const tokenHash = link?.properties?.hashed_token;
    if (error || !tokenHash) throw new Error(PIN_FAIL);
    return { tokenHash };
  });
