const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
  if (req.method === 'GET') {
    return res.status(200).json({
      status: 'API Active',
      message: 'La API de contacto está activa y escuchando peticiones POST.',
      v: '1.3',
      time: new Date().toISOString()
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const origin = req.headers?.origin;
  if (!isAllowedOrigin(origin)) {
    return res.status(403).json({ error: 'Forbidden origin' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const isEn = String(body.lang || '').toLowerCase().startsWith('en');

  // Honeypot anti-spam check
  if (String(body.website || '').trim()) {
    return res.status(200).json({
      success: true,
      message: isEn ? 'Request received' : 'Solicitud recibida'
    });
  }

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const company = String(body.company || '').trim();
  const product = String(body.product || '').trim().slice(0, 120);
  const originTag = String(body.origin_tag || '').trim().slice(0, 120);
  const category = String(body.category || '').trim();
  const message = String(body.message || '').trim();

  if (!name || !email) {
    return res.status(400).json({
      error: isEn ? 'Missing required fields: name and email' : 'Faltan campos obligatorios: nombre y email'
    });
  }

  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({
      error: isEn ? 'Please enter a valid email address.' : 'Introduce una dirección de correo electrónico válida.'
    });
  }

  if (
    name.length > 120 ||
    email.length > 254 ||
    company.length > 160 ||
    category.length > 120 ||
    message.length > 4000
  ) {
    return res.status(400).json({
      error: isEn ? 'One or more fields exceed the allowed length.' : 'Alguno de los campos supera la longitud máxima permitida.'
    });
  }

  try {
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    const RECIPIENT_EMAIL = process.env.RECIPIENT_EMAIL || 'lorenzo@homotec.com';
    const recipients = RECIPIENT_EMAIL.split(',').map((item) => item.trim()).filter(Boolean);

    if (!RESEND_API_KEY) {
      if (process.env.VERCEL_ENV === 'production') {
        return res.status(503).json({
          error: isEn
            ? 'Contact service is temporarily unavailable. Please email us directly.'
            : 'El servicio de contacto no está disponible temporalmente. Escríbenos por email.'
        });
      }
      return res.status(200).json({
        success: true,
        message: isEn
          ? 'SIMULATION MODE: Configure RESEND_API_KEY on Vercel to enable live email delivery.'
          : 'MODO SIMULACIÓN: Configura la RESEND_API_KEY en Vercel para activar el envío real.'
      });
    }

    const escapeHtml = (value = '') => String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');

    const safeSubjectName = name.replace(/[\r\n]+/g, ' ').slice(0, 120);

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Kairos IA <notificaciones@kairosia.digital>',
        to: recipients,
        subject: `Nueva solicitud de Demo: ${safeSubjectName}`,
        html: `
          <h1>Nueva solicitud de contacto</h1>
          <p><strong>Nombre:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Empresa:</strong> ${escapeHtml(company || 'No especificada')}</p>
          <p><strong>Producto de interés:</strong> ${escapeHtml(product || 'No especificado')}</p>
          ${originTag ? `<p><strong>Origen:</strong> ${escapeHtml(originTag)}</p>` : ''}
          <p><strong>Categoría:</strong> ${escapeHtml(category || 'No especificada')}</p>
          <p><strong>Mensaje:</strong> ${escapeHtml(message || 'Sin mensaje')}</p>
        `,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      const collectUrl = process.env.KAIROS_SEO_COLLECT_URL || 'https://kaito.kairosia.digital/kairos_seo/collect';
      const collectToken = process.env.KAIROS_SEO_COLLECT_TOKEN || '';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      try {
        await fetch(collectUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Origin': origin || 'https://www.kairosia.digital',
            'User-Agent': req.headers?.['user-agent'] || 'KairosContactLead/1.0',
            ...(req.headers?.['x-forwarded-for'] ? { 'X-Forwarded-For': String(req.headers['x-forwarded-for']) } : {})
          },
          body: JSON.stringify({
            event_type: 'conversion',
            path: String(body.source_path || '/contacto.html').slice(0, 300),
            lang: isEn ? 'en' : 'es',
            utm_source: String(body.utm_source || '').slice(0, 120),
            utm_medium: String(body.utm_medium || '').slice(0, 120),
            utm_campaign: String(body.utm_campaign || '').slice(0, 120),
            lead_company: company.slice(0, 160),
            lead_category: [product, category].filter(Boolean).join(' · ').slice(0, 120),
            country_code: String(req.headers?.['x-vercel-ip-country'] || '').slice(0, 8),
            token: collectToken
          }),
          signal: controller.signal
        });
      } catch {
        // Non-blocking conversion tracking
      } finally {
        clearTimeout(timer);
      }

      return res.status(200).json({
        success: true,
        message: isEn ? 'Email sent successfully' : 'Email enviado correctamente'
      });
    }

    console.error('Resend API Error:', data);
    return res.status(response.status).json({
      error: isEn ? 'Resend API error' : 'Error de la API de Resend',
      details: data.message || (isEn ? 'Unknown error' : 'Error desconocido'),
      v: '1.3'
    });
  } catch (error) {
    return res.status(500).json({
      error: isEn ? 'Internal server error' : 'Error interno del servidor',
      details: error.message
    });
  }
};
