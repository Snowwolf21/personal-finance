// Save as: proxy.ts in the project root (next to package.json)
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function proxy(req: NextRequest) {
    let res = NextResponse.next({ request: req });
    const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list) => {
            list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
    },
    });
    const { data: { user } } = await sb.auth.getUser();
    const path = req.nextUrl.pathname;

    if (!user && !path.startsWith('/login')) {
    if (path.startsWith('/api')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    return NextResponse.redirect(new URL('/login', req.url));
    }
    return res;
}

export const config = { matcher: ['/((?!_next|favicon.ico|avatars|.*\\.(?:svg|png|jpg)$).*)'],
};
