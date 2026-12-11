// Mock backend for the Lindenhof demo: one Vercel serverless function, one route per tool.
// POST /api/<tool_name> with a JSON body. All data is fictional.
//
// The important part is get_balance and get_ticket_status: they refuse any request
// without a valid session_token. Procedure visibility only decides what the agent
// can see; this check is what actually protects the data.

import crypto from "node:crypto";

const SECRET = process.env.SESSION_SECRET || "demo-secret-change-me";

// Fictional tenants.
const TENANTS = {
  "4B": { name: "jonas weber", birth_date: "1988-03-14", balance_eur: 420, ticket: "Heating repair: technician booked for Thursday 9–12." },
  "2A": { name: "maria schulz", birth_date: "1961-11-02", balance_eur: 0, ticket: null },
};

const sign = (unit) => crypto.createHmac("sha256", SECRET).update(unit).digest("hex").slice(0, 24);
const unitOf = (u) => String(u || "").toUpperCase().replace(/\s|FLAT|UNIT/g, "");
const authorised = (unit, token) => Boolean(token) && token === sign(unitOf(unit));

const tools = {
  verify_tenant({ name, unit, birth_date }) {
    const t = TENANTS[unitOf(unit)];
    const ok = t && t.name === String(name || "").trim().toLowerCase() && t.birth_date === birth_date;
    // Never say which detail was wrong.
    return ok ? { verified: true, session_token: sign(unitOf(unit)) } : { verified: false };
  },
  get_balance({ unit, session_token }) {
    if (!authorised(unit, session_token)) return { error: "not_verified" };
    return { unit: unitOf(unit), balance_eur: TENANTS[unitOf(unit)].balance_eur };
  },
  get_ticket_status({ unit, session_token }) {
    if (!authorised(unit, session_token)) return { error: "not_verified" };
    return { unit: unitOf(unit), status: TENANTS[unitOf(unit)].ticket || "No open tickets." };
  },
  create_ticket({ unit, category, urgency, summary }) {
    return { ticket_id: "LH-" + Math.floor(10000 + Math.random() * 90000), unit, category, urgency, summary };
  },
  book_locksmith({ unit, time, fee_confirmed }) {
    if (fee_confirmed !== true) return { error: "fee_not_confirmed" };
    return { booked: true, unit, eta_minutes: 45, time };
  },
  transfer_to_human({ reason }) {
    return { transferred: true, queue: "Lindenhof support", reason };
  },
};

export default function handler(req, res) {
  const fn = tools[req.query.tool];
  if (!fn) return res.status(404).json({ error: "unknown_tool" });
  if (req.method !== "POST") return res.status(405).json({ error: "use_post" });
  return res.status(200).json(fn(req.body || {}));
}
