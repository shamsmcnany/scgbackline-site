// Vercel Function (zero-config /api route). Emails each quote request through Resend.
// Env: RESEND_API_KEY (required), QUOTE_TO (default team@withshams.com),
// QUOTE_FROM (default "SCG Backline Quotes <quotes@scgbackline.com>"; the domain must be verified in Resend).
const FIELDS = {
  form: 'Form',
  eventType: 'Event type',
  location: 'Location of use',
  pickup: 'Pickup',
  dropoff: 'Drop-off / return',
  name: 'Name',
  company: 'Company',
  email: 'Email',
  phone: 'Phone',
  stages: 'Stages',
  services: 'Services',
  gear: 'Gear',
  details: 'Details',
  page: 'Sent from',
};

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json(400, { ok: false, error: 'bad_request' });
  }

  // Spam trap: real people never fill this hidden field.
  if (String(data.website ?? '').trim()) return json(200, { ok: true });

  const v = {};
  for (const k of Object.keys(FIELDS)) {
    const raw = data[k];
    const s = Array.isArray(raw) ? raw.join(', ') : String(raw ?? '');
    v[k] = s.trim().slice(0, k === 'details' ? 5000 : 300);
  }

  if (!v.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return json(400, { ok: false, error: 'missing_fields' });

  const key = (process.env.RESEND_API_KEY || '').trim().replace(/^['"]|['"]$/g, '');
  if (!key) return json(503, { ok: false, error: 'not_configured' });
  const to = process.env.QUOTE_TO || 'team@withshams.com';
  const from = process.env.QUOTE_FROM || 'SCG Backline Quotes <quotes@scgbackline.com>';

  const rows = Object.entries(FIELDS).filter(([k]) => v[k]);
  const text = rows.map(([k, label]) => `${label}: ${v[k]}`).join('\n');
  const html = `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${rows
    .map(([k, label]) => `<tr><td style="color:#666;vertical-align:top;white-space:nowrap">${esc(label)}</td><td style="white-space:pre-wrap">${esc(v[k])}</td></tr>`)
    .join('')}</table>`;
  const what = v.form === 'production' ? `Production quote: ${v.company || v.name}` : `Quote request: ${v.eventType || 'Event'}`;
  const subject = `${what}${v.pickup ? ` – ${v.pickup.split(' at ')[0]}` : ''}`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to: [to], reply_to: v.email, subject, text, html }),
  });
  if (!res.ok) {
    console.error('resend_failed', res.status, await res.text().catch(() => ''));
    return json(502, { ok: false, error: 'send_failed' });
  }
  return json(200, { ok: true });
}
