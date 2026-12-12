import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { PASSWORD_RECOVERY_COOKIE } from "@/lib/auth/recovery-cookie";
import type { Database } from "@/lib/supabase/types";
import { getAdminEmails } from "@/lib/admin-emails";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  // Redirect HTML em Server Action quebra o protocolo do Next ("unexpected response")
  const isServerAction = request.headers.has("next-action");
  const isPasswordResetRoute = pathname.startsWith("/nova-senha");
  const isAuthRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/cadastro") ||
    pathname.startsWith("/recuperar-senha") ||
    pathname.startsWith("/verificar-email") ||
    isPasswordResetRoute;
  const isLandingRoute = pathname === "/";
  const isWaitingRoute = pathname.startsWith("/aguardando-liberacao");
  const isAdminRoute = pathname.startsWith("/admin");
  const isPublicRoute =
    isLandingRoute ||
    pathname.startsWith("/privacidade") ||
    pathname.startsWith("/termos") ||
    pathname.startsWith("/auth/callback") ||
    pathname.startsWith("/icons") ||
    pathname.startsWith("/manifest") ||
    pathname === "/sw.js" ||
    pathname === "/favicon.ico";

  if (isPublicRoute) {
    return supabaseResponse;
  }

  if (!user && !isAuthRoute) {
    if (isServerAction) {
      return supabaseResponse;
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (!user) {
    return supabaseResponse;
  }

  if (isServerAction) {
    return supabaseResponse;
  }

  const inPasswordRecovery =
    request.cookies.get(PASSWORD_RECOVERY_COOKIE)?.value === "1";

  // Link de e-mail: sessão só serve para trocar a senha — não entra no app.
  if (
    inPasswordRecovery &&
    !isPasswordResetRoute &&
    !pathname.startsWith("/auth/callback")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/nova-senha";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, access_status")
    .eq("id", user.id)
    .maybeSingle();

  // Sem migration ainda: não bloqueia o app
  if (profileError) {
    return supabaseResponse;
  }

  let role = profile?.role ?? "user";
  let accessStatus = profile?.access_status ?? "pending";

  const adminEmails = getAdminEmails();
  const email = user.email?.trim().toLowerCase() ?? "";
  if (email && adminEmails.includes(email) && role !== "admin") {
    try {
      const { createServiceClient } = await import("@/lib/supabase/admin");
      const { replaceProfileRow } = await import(
        "@/features/admin/profile-write"
      );
      const service = createServiceClient();
      await replaceProfileRow(service, user.id, {
        role: "admin",
        access_status: "active",
        liberated_at: new Date().toISOString(),
      });
      role = "admin";
      accessStatus = "active";
    } catch {
      // Service role ausente: segue sem bootstrap
      role = "admin";
      accessStatus = "active";
    }
  }

  const isAdmin = role === "admin";
  const canUse = isAdmin || accessStatus === "active";

  // /nova-senha precisa da sessão do link — não redireciona para o painel.
  if (user && isAuthRoute && !isPasswordResetRoute) {
    const url = request.nextUrl.clone();
    url.pathname = isAdmin ? "/admin" : canUse ? "/inicio" : "/aguardando-liberacao";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (isAdminRoute && !isAdmin) {
    const url = request.nextUrl.clone();
    url.pathname = canUse ? "/inicio" : "/aguardando-liberacao";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (
    !canUse &&
    !isWaitingRoute &&
    !isAdminRoute &&
    !isPasswordResetRoute
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/aguardando-liberacao";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (canUse && isWaitingRoute) {
    const url = request.nextUrl.clone();
    url.pathname = isAdmin ? "/admin" : "/inicio";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
