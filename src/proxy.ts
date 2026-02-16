import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default function proxy(req: NextRequest) {
  // const token = req.cookies.get('access_token')?.value;

   // Only these routes require authentication
  // const protectedRoutes = [
  //   '/checkout',
  //   '/order-confirmation',
  //   '/dashboard',
  // ]

  // const pathname = req.nextUrl.pathname

  // const isProtected = protectedRoutes.some(route =>
  //   pathname.startsWith(route)
  // )

  // if (!token && isProtected) {
  //   return NextResponse.redirect(new URL('/signin', req.url))
  // }
  // if (isProtected) {
  //   return NextResponse.redirect(new URL('/signin', req.url))
  // }

  // return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next|static|favicon.ico).*)'], // apply globally except _next, static, favicon
}
