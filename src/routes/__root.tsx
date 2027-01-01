import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { SettingsProvider } from "@/lib/settings";
import { MusicProvider } from "@/lib/music";
import { AccountProvider } from "@/lib/account";
import { SiteShell } from "@/components/SiteShell";
import { Toaster } from "@/components/ui/sonner";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page Not Found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The Page You Are Looking For Does Not Exist Or Has Been Moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="btn-solid inline-flex items-center justify-center rounded-2xl px-5 py-2.5"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This Page Did Not Load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something Went Wrong On Our End. You Can Try Again Or Go Back Home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn-solid inline-flex items-center justify-center rounded-2xl px-5 py-2.5"
          >
            Try Again
          </button>
          <a
            href="/"
            className="btn-3d inline-flex items-center justify-center rounded-2xl px-5 py-2.5"
          >
            Go Home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "google-site-verification", content: "j6muxMQ4659tHDUfFBaZjOekkihFB8OULs9402yROX0" },
      { title: "Sheikh Sanawar - Portfolio Website" },
      { name: "description", content: "Sheikh Sanawar Also Known As GamerOwlen. A Content Creator, Gamer, And The Founder/CEO Of KREYSET. The Official Portfolio Website To Get Everything From Sheikh Sanawar." },
      { name: "author", content: "Sheikh Sanawar" },
      { property: "og:title", content: "Sheikh Sanawar - Portfolio Website" },
      { property: "og:description", content: "Sheikh Sanawar Also Known As GamerOwlen. A Content Creator, Gamer, And The Founder/CEO Of KREYSET. The Official Portfolio Website To Get Everything From Sheikh Sanawar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": [
        { "@type": "Person", name: "Sheikh Sanawar", alternateName: "GamerOwlen", jobTitle: "Content Creator, Gamer And Founder Of KREYSET", sameAs: ["https://www.youtube.com/@SheikhSanawar20", "https://www.instagram.com/Gamer_Owlen", "https://x.com/GamerOwlen", "https://www.twitch.tv/GamerOwlen", "https://sheikhsanawar.medium.com", "https://bsky.app/profile/sheikhsanawar.bsky.social"] },
        { "@type": "WebSite", name: "Sheikh Sanawar - Portfolio Website" },
      ] }) },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800&family=Bodoni+Moda:wght@400;600;700&family=Comic+Neue:wght@400;700&family=Pixelify+Sans:wght@400;600;700&family=Dancing+Script:wght@400;600;700&family=Roboto:wght@400;500;700&display=swap" },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-TV9WSJQF');",
          }}
        />
        <HeadContent />
      </head>
      <body>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-TV9WSJQF"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <SettingsProvider>
        <AccountProvider>
        <MusicProvider>
          <SiteShell>
            <Outlet />
          </SiteShell>
        </MusicProvider>
        </AccountProvider>
        <Toaster />
      </SettingsProvider>
    </QueryClientProvider>
  );
}
