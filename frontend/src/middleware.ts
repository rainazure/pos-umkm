import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Subdomain yang dikecualikan (bukan tenant subdomain)
 */
const EXCLUDED_SUBDOMAINS = ['www', 'app', 'api', 'admin'];

/**
 * Middleware untuk:
 * 1. Mendeteksi subdomain tenant dari hostname
 * 2. Menambahkan security headers pada setiap response
 *
 * Contoh: avisa.ruangkasir.id -> slug = 'avisa'
 *
 * Di mode development, mendukung:
 * - slug.localhost:3001
 * - fallback query param ?tenant=slug
 */
export function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') || '';
  const url = request.nextUrl.clone();

  let tenantSlug: string | null = null;

  // Deteksi subdomain dari hostname
  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN || 'ruangkasir.id';

  if (hostname.includes(appDomain)) {
    // Production: avisa.ruangkasir.id
    const subdomain = hostname.replace(`.${appDomain}`, '').split(':')[0];
    if (subdomain && !EXCLUDED_SUBDOMAINS.includes(subdomain) && subdomain !== appDomain.split('.')[0]) {
      tenantSlug = subdomain;
    }
  } else if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
    // Development: slug.localhost:3001
    const parts = hostname.split(':')[0].split('.');
    if (parts.length > 1 && parts[0] !== 'localhost' && parts[0] !== '127') {
      const subdomain = parts[0];
      if (!EXCLUDED_SUBDOMAINS.includes(subdomain)) {
        tenantSlug = subdomain;
      }
    }

    // Fallback: query param ?tenant=slug
    if (!tenantSlug) {
      const tenantParam = url.searchParams.get('tenant');
      if (tenantParam) {
        tenantSlug = tenantParam;
      }
    }
  }

  // Set header x-tenant-slug dan cookie untuk downstream
  const response = NextResponse.next();

  if (tenantSlug) {
    response.headers.set('x-tenant-slug', tenantSlug);
    response.cookies.set('tenant-slug', tenantSlug, {
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365, // 1 tahun
    });
  }

  // ==================== Security Headers ====================

  // Cegah clickjacking
  response.headers.set('X-Frame-Options', 'DENY');

  // Cegah MIME-type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');

  // Content Security Policy
  response.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Next.js membutuhkan unsafe-inline/eval
      "style-src 'self' 'unsafe-inline'", // Tailwind inline styles
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' " + (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'),
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  );

  // Permissions Policy - batasi akses fitur browser
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(self)',
  );

  // Referrer policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // HSTS
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains',
  );

  return response;
}

export const config = {
  matcher: [
    /*
     * Match semua path kecuali:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - file-file statis (gambar, font, dll)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|eot)$).*)',
  ],
};
