import { NextRequest, NextResponse } from 'next/server';

const ADMIN_ROUTE_PREFIX = '/admin';
const PUBLIC_ADMIN_PREFIX = '/india';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === PUBLIC_ADMIN_PREFIX || pathname === `${PUBLIC_ADMIN_PREFIX}/`) {
    const destination = request.nextUrl.clone();
    destination.pathname = `${PUBLIC_ADMIN_PREFIX}/login`;
    return NextResponse.redirect(destination);
  }

  if (pathname === ADMIN_ROUTE_PREFIX || pathname === `${ADMIN_ROUTE_PREFIX}/`) {
    const destination = request.nextUrl.clone();
    destination.pathname = `${PUBLIC_ADMIN_PREFIX}/login`;
    return NextResponse.redirect(destination);
  }

  if (pathname.startsWith(`${ADMIN_ROUTE_PREFIX}/`)) {
    const destination = request.nextUrl.clone();
    destination.pathname = pathname.replace(/^\/admin(?=\/|$)/, PUBLIC_ADMIN_PREFIX);
    return NextResponse.redirect(destination);
  }

  if (pathname.startsWith(`${PUBLIC_ADMIN_PREFIX}/`)) {
    const destination = request.nextUrl.clone();
    destination.pathname = pathname.replace(/^\/india(?=\/|$)/, ADMIN_ROUTE_PREFIX);
    return NextResponse.rewrite(destination);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/india/:path*'],
};
