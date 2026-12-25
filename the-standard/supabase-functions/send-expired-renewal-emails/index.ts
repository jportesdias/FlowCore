import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const INTERVAL_DAYS = 15;
const MAX_PER_RUN = 90;
const SITE = "https://flowcoresolutions.com.br/the-standard";
const WHATSAPP = "https://wa.me/5524998788760";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return json({ ok: true });
  if (request.method !== "POST") return json({ error: "Metodo nao permitido." }, 405);

  try {
    const supabase = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
      auth: { persistSession: false }
    });
    const queryToken = new URL(request.url).searchParams.get("token");
    const raw = await request.text();
    let body: Record<string, unknown> = {};
    try { body = JSON.parse(raw || "{}"); } catch { body = {}; }

    const token = String(queryToken || body.token || "");
    if (token) return unsubscribe(supabase, token);

    if (request.headers.get("x-flowcore-cron-secret") !== env("FLOWCORE_RENEWAL_CRON_SECRET")) {
      return json({ error: "Chamada nao autorizada." }, 401);
    }

    if (body.test_email) {
      await send(String(body.test_email), "Aluno", "00000000-0000-0000-0000-000000000000");
      return json({ ok: true, test: true });
    }

    const due = await findDue(supabase);
    if (body.dry_run) return json({ ok: true, due: due.length });

    let sent = 0;
    let failed = 0;
    for (const student of due.slice(0, MAX_PER_RUN)) {
      const now = new Date().toISOString();
      const saved = await supabase.from("renewal_campaign")
        .upsert({ student_id: student.id, last_sent_at: now }, { onConflict: "student_id" })
        .select("token").single();
      if (saved.error) throw saved.error;

      try {
        await send(student.email, student.name, saved.data.token);
        await supabase.from("renewal_campaign")
          .update({ sent_count: student.sentCount + 1, last_error: null })
          .eq("student_id", student.id);
        sent++;
      } catch (error) {
        await supabase.from("renewal_campaign")
          .update({ last_sent_at: student.lastSentAt, last_error: message(error).slice(0, 500) })
          .eq("student_id", student.id);
        failed++;
      }
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    return json({ ok: true, due: due.length, sent, failed });
  } catch (error) {
    console.error("send-expired-renewal-emails", error);
    return json({ error: message(error) }, 500);
  }
});

async function unsubscribe(supabase: any, token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return json({ error: "Link invalido." }, 400);
  const { data, error } = await supabase.from("renewal_campaign")
    .update({ opted_out_at: new Date().toISOString() })
    .eq("token", token)
    .select("student_id");
  if (error) throw error;
  return data.length ? json({ ok: true }) : json({ error: "Link invalido." }, 404);
}

async function all(build: () => any) {
  const rows: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await build().range(from, from + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

async function findDue(supabase: any) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
  const orders = await all(() => supabase.from("membership_orders")
    .select("id,student_id,status,valid_until")
    .in("status", ["active", "paid", "expired", "canceled", "cancelled", "inactive"])
    .order("id"));
  const students = await all(() => supabase.from("students").select("id,name,email").order("id"));
  const campaign = await all(() => supabase.from("renewal_campaign")
    .select("student_id,last_sent_at,opted_out_at,sent_count").order("student_id"));

  const active = new Set(orders
    .filter((o) => ["active", "paid"].includes(o.status) && (!o.valid_until || o.valid_until >= today))
    .map((o) => o.student_id));
  const expired = new Set(orders
    .filter((o) => o.valid_until && o.valid_until < today)
    .map((o) => o.student_id));
  const byStudent = new Map(campaign.map((c) => [c.student_id, c]));
  const limit = Date.now() - (INTERVAL_DAYS * 86400000 - 3600000);

  return students
    .filter((s) => s.email && expired.has(s.id) && !active.has(s.id))
    .map((s) => {
      const c: any = byStudent.get(s.id);
      return { ...s, lastSentAt: c?.last_sent_at || null, optedOut: Boolean(c?.opted_out_at), sentCount: c?.sent_count || 0 };
    })
    .filter((s) => !s.optedOut && (!s.lastSentAt || Date.parse(s.lastSentAt) <= limit))
    .sort((a, b) => String(a.lastSentAt || "").localeCompare(String(b.lastSentAt || "")));
}

async function send(email: string, rawName: string, token: string) {
  const first = String(rawName || "").trim().split(/\s+/)[0] || "Aluno";
  const oneClick = `${env("SUPABASE_URL")}/functions/v1/send-expired-renewal-emails?token=${token}`;
  const page = `${SITE}/descadastrar.html?t=${token}`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env("FLOWCORE_RENEWAL_FROM_EMAIL"),
      to: [email],
      subject: "Seu acesso à plataforma venceu",
      headers: { "List-Unsubscribe": `<${oneClick}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      html: html(escapeHtml(first), page),
      text: `Olá, ${first}.\n\nSeu acesso à plataforma venceu. Como você já foi nosso aluno, pode renovar com uma destas condições:\n\n6 meses: R$ 239,40 (R$ 39,90 por mês)\n3 meses: R$ 149,70 (R$ 49,90 por mês)\nMensal: R$ 59,90 por mês\n\nRenovar pelo WhatsApp (24) 99878-8760: ${WHATSAPP}\n\nNão quero mais receber estes avisos: ${page}`
    })
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(String(result?.message || `Resend status ${response.status}`));
  }
}

function plan(title: string, price: string, detail: string, highlight = false) {
  const border = highlight ? "2px solid #e55b13;background:#fffaf2" : "1px solid #dbe2ea";
  const color = highlight ? "#a8400d" : "#071121";
  return `<tr><td style="padding:16px;border:${border};border-radius:10px;"><strong style="font-size:17px;">${title}</strong><br><span style="font-size:24px;color:${color};font-weight:700;">${price}</span> <span style="color:#64748b;font-size:14px;">${detail}</span></td></tr><tr><td style="height:10px;"></td></tr>`;
}

function html(name: string, page: string) {
  return `<!doctype html>
<html lang="pt-BR"><body style="margin:0;background:#eef2f6;font-family:Arial,sans-serif;color:#071121;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef2f6;padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">
<tr><td style="height:5px;background:#e55b13;"></td></tr>
<tr><td style="padding:32px;">
<img src="${SITE}/assets/logo-academy-preta.png" alt="FlowCore Academy" width="200" style="display:block;margin:0 0 24px;">
<p style="margin:0 0 10px;font-size:16px;">Olá, ${name}.</p>
<h1 style="margin:0 0 14px;font-size:26px;line-height:1.25;">Seu acesso à plataforma venceu</h1>
<p style="margin:0 0 22px;color:#475569;font-size:16px;line-height:1.6;">Como você já foi nosso aluno, pode renovar com uma destas condições:</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 14px;">
${plan("6 meses", "R$ 239,40", "R$ 39,90 por mês", true)}${plan("3 meses", "R$ 149,70", "R$ 49,90 por mês")}${plan("Mensal", "R$ 59,90", "por mês")}
</table>
<a href="${WHATSAPP}" style="display:block;padding:15px 20px;border-radius:8px;background:#e55b13;color:#ffffff;text-align:center;text-decoration:none;font-weight:700;">Renovar pelo WhatsApp</a>
<p style="margin:14px 0 0;text-align:center;color:#475569;font-size:14px;">(24) 99878-8760</p>
<p style="margin:26px 0 0;color:#94a3b8;font-size:12px;line-height:1.5;">FlowCore Academy · <a href="${page}" style="color:#64748b;">Não quero mais receber estes avisos</a></p>
</td></tr></table></td></tr></table></body></html>`;
}

function env(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Secret obrigatorio ausente: ${name}`);
  return value;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c] || c);
}

function message(error: unknown) {
  return error instanceof Error ? error.message : String((error as any)?.message || error);
}

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: { ...cors, "Content-Type": "application/json" } });
}
