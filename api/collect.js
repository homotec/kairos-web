function isAllowedOrigin(origin) {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    if (host === 'www.kairosia.digital' || host === 'kairosia.digital') {
      return parsed.protocol === 'https:';
    }
    if (host === 'localhost' || host === '127.0.0.1') {
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    }
    if (host.endsWith('.vercel.app') && parsed.protocol === 'https:') {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(204).end();
  }

  const origin = req.headers?.origin || '';
  if (!isAllowedOrigin(origin)) {
    return res.status(403).json({ error: 'Forbidden origin' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  if (!body || typeof body !== 'object') {
    body = {};
  }

  const collectUrl = process.env.KAIROS_SEO_COLLECT_URL || 'https://kaito.kairosia.digital/kairos_seo/collect';
  const collectToken = process.env.KAIROS_SEO_COLLECT_TOKEN || '';
  const countryCode = String(
    req.headers?.['x-vercel-ip-country'] || req.headers?.['cf-ipcountry'] || ''
  ).trim().toUpperCase().slice(0, 8);

  const forwardPayload = {
    event_type: String(body.event_type || 'pageview').slice(0, 32),
    path: String(body.path || '/').slice(0, 300),
    title: String(body.title || '').slice(0, 220),
    lang: String(body.lang || 'es').slice(0, 12),
    referrer: String(body.referrer || '').slice(0, 400),
    utm_source: String(body.utm_source || '').slice(0, 120),
    utm_medium: String(body.utm_medium || '').slice(0, 120),
    utm_campaign: String(body.utm_campaign || '').slice(0, 120),
    screen_w: Number(body.screen_w) || 0,
    country_code: countryCode,
    token: collectToken
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);

  try {
    const forwardedFor = req.headers?.['x-forwarded-for'] || '';
    const userAgent = req.headers?.['user-agent'] || 'KairosWebProxy/1.0';
    await fetch(collectUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Origin': origin || 'https://www.kairosia.digital',
        'User-Agent': userAgent,
        ...(forwardedFor ? { 'X-Forwarded-For': String(forwardedFor) } : {})
      },
      body: JSON.stringify(forwardPayload),
      signal: controller.signal
    });
  } catch {
    // Non-blocking best effort
  } finally {
    clearTimeout(timer);
  }

  return res.status(204).end();
};
