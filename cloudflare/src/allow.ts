// ALLOWED_CLIENTS: comma-separated IPs and/or hostnames (e.g. a dynamic-DNS name for a home connection).
// Unset or unresolvable means nobody gets in.
export async function allowedIps(list: string, resolve: (name: string) => Promise<string[]> = lookup): Promise<string[]> {
  const entries = list.split(',').map((s) => s.trim()).filter(Boolean);
  const isIp = (s: string) => /^[\d.]+$/.test(s) || s.includes(':');
  const names = await Promise.all(entries.filter((s) => !isIp(s)).map(resolve));
  return [...entries.filter(isIp), ...names.flat()];
}

async function lookup(name: string): Promise<string[]> {
  const ask = (type: string) => fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
    { headers: { accept: 'application/dns-json' }, cf: { cacheTtl: 60, cacheEverything: true } })
    .then((r) => r.json<{ Answer?: { type: number; data: string }[] }>())
    .then((j) => (j.Answer ?? []).filter((a) => a.type === 1 || a.type === 28).map((a) => a.data))
    .catch(() => []); // lookup failure: fail closed
  return (await Promise.all([ask('A'), ask('AAAA')])).flat();
}
