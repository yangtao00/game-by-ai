import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  return NextResponse.next();
}

// 针对 app 目录下的页面进行权限校验
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|tinymce|template|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
