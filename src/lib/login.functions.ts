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
