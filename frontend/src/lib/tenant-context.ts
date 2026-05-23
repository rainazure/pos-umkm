/**
 * Utilitas untuk mendapatkan tenant slug dari berbagai sumber:
 * 1. Subdomain (jika di xxx.ruangkasir.id)
 * 2. Cookie tenant-slug (di-set oleh middleware)
 * 3. Query param ?tenant=slug (dev mode)
 * 4. Info tenant dari user yang sedang login
 */

const EXCLUDED_SUBDOMAINS = ['www', 'app', 'api', 'admin'];

/**
 * Ambil tenant slug dari subdomain hostname saat ini
 */
export function getTenantSlugFromHostname(): string | null {
  if (typeof window === 'undefined') return null;

  const hostname = window.location.hostname;
  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN || 'ruangkasir.id';

  // Production: avisa.ruangkasir.id
  if (hostname.endsWith(`.${appDomain}`)) {
    const subdomain = hostname.replace(`.${appDomain}`, '');
    if (subdomain && !EXCLUDED_SUBDOMAINS.includes(subdomain)) {
      return subdomain;
    }
  }

  // Development: slug.localhost
  if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
    const parts = hostname.split('.');
    if (parts.length > 1 && parts[parts.length - 1] === 'localhost') {
      const subdomain = parts[0];
      if (!EXCLUDED_SUBDOMAINS.includes(subdomain)) {
        return subdomain;
      }
    }
  }

  return null;
}

/**
 * Ambil tenant slug dari cookie (di-set oleh middleware)
 */
export function getTenantSlugFromCookie(): string | null {
  if (typeof document === 'undefined') return null;

  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [key, value] = cookie.trim().split('=');
    if (key === 'tenant-slug' && value) {
      return decodeURIComponent(value);
    }
  }

  return null;
}

/**
 * Ambil tenant slug dari query param (dev fallback)
 */
export function getTenantSlugFromQuery(): string | null {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  return params.get('tenant');
}

/**
 * Ambil tenant slug dari sumber manapun yang tersedia
 * Prioritas: subdomain > cookie > query param
 */
export function getTenantSlug(): string | null {
  return (
    getTenantSlugFromHostname() ||
    getTenantSlugFromCookie() ||
    getTenantSlugFromQuery()
  );
}

/**
 * Cek apakah saat ini di dalam konteks subdomain tenant
 */
export function isOnTenantSubdomain(): boolean {
  return getTenantSlugFromHostname() !== null;
}

/**
 * Generate URL subdomain untuk tenant tertentu
 */
export function getTenantUrl(slug: string): string {
  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN || 'ruangkasir.id';
  const protocol = typeof window !== 'undefined' ? window.location.protocol : 'https:';

  if (typeof window !== 'undefined' && window.location.hostname.includes('localhost')) {
    const port = window.location.port ? `:${window.location.port}` : '';
    return `${protocol}//${slug}.localhost${port}`;
  }

  return `${protocol}//${slug}.${appDomain}`;
}
