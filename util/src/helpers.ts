export const IMAGEKIT_ENDPOINT = 'https://ik.imagekit.io/krishdheniya';

const ALLOWED_CITATION_TAGS = new Set([
  'b',
  'strong',
  'i',
  'em',
  'u',
  'sup',
  'sub',
  'span',
  'small',
  'br',
  'a',
]);

/**
 * Validates that a string is an explicit HTTP/HTTPS URL.
 */
export function isSafeHttpUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || /[\r\n\0]/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates that a URL is either HTTP(S) or a single-slash app-relative path
 * (rejecting javascript:, data:, vbscript:, and protocol-relative // URLs).
 */
export function isSafeHttpOrRelativeUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || /[\r\n\0]/.test(trimmed)) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  return isSafeHttpUrl(trimmed);
}

/**
 * Resolves stored image paths (local public assets, ImageKit relative paths,
 * backend `/api/media/:id` paths, or full external URLs) into browser-loadable URLs.
 */
export function resolveImageUrl(
  src?: string | null,
  backendBaseUrl?: string
): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (!trimmed || /[\r\n\0]/.test(trimmed)) return '';

  // Block protocol-relative URLs and unsafe non-image schemes
  if (trimmed.startsWith('//')) return '';
  if (trimmed.toLowerCase().startsWith('data:image/')) {
    return trimmed;
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return isSafeHttpUrl(trimmed) ? trimmed : '';
  }

  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;

  if (normalized.startsWith('/images/')) {
    return `${IMAGEKIT_ENDPOINT}${normalized}`;
  }

  if (normalized.startsWith('/api/media/') && backendBaseUrl) {
    return `${backendBaseUrl.replace(/\/$/, '')}${normalized}`;
  }

  return normalized;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function extractAttr(attrs: string, name: string): string | null {
  const regex = new RegExp(
    `(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + '`' + `]+))`,
    'i'
  );
  const match = regex.exec(attrs);
  if (!match) return null;
  return (match[1] ?? match[2] ?? match[3] ?? '').trim();
}

/**
 * Sanitizes rich publication citation HTML to a strict formatting allowlist,
 * converts JSX `className=` attributes to `class=`, and rejects unsafe links.
 */
export function sanitizeCitationHtml(raw?: string | null): string {
  if (!raw) return '';

  let cleaned = raw
    .replace(/<(script|style|iframe|object|embed|svg|math|form|textarea|select|option|meta|link|base)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select|option|meta|link|base)\b[^>]*\/?>/gi, '')
    .replace(/\bclassName=/g, 'class=')
    .replace(/\\([_\-[\]()])/g, '$1');

  cleaned = cleaned.replace(/<\/?([a-zA-Z][a-zA-Z0-9:-]*)([^>]*)>/g, (full, rawTag, rawAttrs) => {
    const tag = String(rawTag).toLowerCase();
    const isClosing = full.startsWith('</');

    if (!ALLOWED_CITATION_TAGS.has(tag)) {
      return '';
    }

    if (isClosing) {
      return tag === 'br' ? '' : `</${tag}>`;
    }

    if (tag === 'br') {
      return '<br />';
    }

    const attrs = String(rawAttrs || '');
    const classValue = extractAttr(attrs, 'class');
    const safeClass =
      classValue && /^[a-zA-Z0-9\s_:/-]+$/.test(classValue) ? classValue : '';

    if (tag === 'a') {
      const href = extractAttr(attrs, 'href');
      if (!href || !isSafeHttpOrRelativeUrl(href)) {
        return '<span>';
      }
      const linkClass = safeClass || 'text-sky-600 hover:underline';
      return `<a href="${escapeHtmlAttr(href)}" target="_blank" rel="noopener noreferrer" class="${escapeHtmlAttr(linkClass)}">`;
    }

    return safeClass ? `<${tag} class="${escapeHtmlAttr(safeClass)}">` : `<${tag}>`;
  });

  return cleaned;
}

/**
 * Normalizes login identifier so both `info@bharathhaithal.com` and
 * `info.bharathhaithal.com` map cleanly to the canonical admin email address.
 */
export function normalizeAdminEmail(
  input: string,
  canonicalEmail = 'info@bharathhaithal.com'
): string {
  const cleaned = input.trim().toLowerCase();
  if (cleaned === 'info.bharathhaithal.com') {
    return canonicalEmail.toLowerCase();
  }
  return cleaned;
}

export function isAuthorizedAdminInput(
  input: string,
  allowedEmails: string[] = ['info@bharathhaithal.com', 'info.bharathhaithal.com']
): boolean {
  const cleaned = input.trim().toLowerCase();
  const normalizedList = allowedEmails.map((e) => e.trim().toLowerCase());
  if (normalizedList.includes(cleaned)) {
    return true;
  }
  const normalized = normalizeAdminEmail(cleaned, allowedEmails[0] || 'info@bharathhaithal.com');
  return normalizedList.includes(normalized);
}

export function formatPadNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}
