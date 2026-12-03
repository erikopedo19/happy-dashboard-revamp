// Email clients require inline values; keep all email design tokens here.
export const emailTheme = {
  background: '#f5f5f7', surface: '#ffffff', ink: '#202124',
  muted: '#65676b', border: '#e6e6e9', accent: '#d92d53', onAccent: '#ffffff',
  font: "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif",
  logo: 'https://cutzioo.com/__l5e/assets-v1/73db5242-2eb7-4a09-ae43-1ef5358c6085/cutzioo-check.png',
};

export function escapeEmail(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char));
}

export function emailButton(label: string, url: string) {
  return `<a href="${escapeEmail(url)}" style="display:inline-block;background:${emailTheme.accent};color:${emailTheme.onAccent};font-size:15px;font-weight:600;line-height:22px;text-decoration:none;padding:13px 22px;border-radius:6px;">${escapeEmail(label)}</a>`;
}

export function emailLayout(content: string, preview = '', locale = 'en') {
  const t = emailTheme;
  return `<!doctype html><html lang="${escapeEmail(locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cutzioo</title></head>
<body style="margin:0;padding:0;background:${t.background};color:${t.ink};font-family:${t.font};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeEmail(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${t.background};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:${t.surface};border:1px solid ${t.border};border-radius:8px;">
<tr><td style="padding:28px 24px;border-bottom:1px solid ${t.border};"><a href="https://cutzioo.com" style="color:${t.ink};text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td><img src="${t.logo}" width="36" height="36" alt="" style="display:block;border:0;"></td><td style="padding-left:10px;font-size:22px;line-height:30px;font-weight:700;">Cutzioo</td></tr></table></a></td></tr>
<tr><td style="padding:28px 24px;font-size:15px;line-height:1.7;">${content}</td></tr>
<tr><td style="padding:20px 24px;border-top:1px solid ${t.border};font-size:12px;line-height:1.6;color:${t.muted};"><a href="https://cutzioo.com" style="color:${t.muted};text-decoration:none;">cutzioo.com</a><span style="padding:0 8px;">·</span><a href="mailto:hello@cutzioo.com" style="color:${t.muted};text-decoration:none;">hello@cutzioo.com</a></td></tr>
</table></td></tr></table></body></html>`;
}

export function emailHeading(title: string) {
  return `<h1 style="margin:0 0 20px;font-size:26px;line-height:1.25;font-weight:600;color:${emailTheme.ink};">${escapeEmail(title)}</h1>`;
}