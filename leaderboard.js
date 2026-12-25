// Ortak Supabase + localStorage Liderlik Yöneticisi
async function supabaseRequest(table, { method = "GET", query = "", body = null } = {}) {
  const base = CLOUD_CONFIG.url.replace(/\/+$/, "");
  const res = await fetch(`${base}/rest/v1/${table}${query}`, {
    method,
    headers: {
      apikey: CLOUD_CONFIG.anonKey,
      Authorization: `Bearer ${CLOUD_CONFIG.anonKey}`,
      ...(body ? { "Content-Type": "application/json", Prefer: "return=representation" } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`${table} (${res.status}): ${errText}`);
  }
  return method === "GET" ? res.json() : res.text();
}

function readLocalBoard(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function writeLocalBoard(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}
