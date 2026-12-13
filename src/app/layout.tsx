import type { Metadata, Viewport } from "next";
import { Amiri, DM_Sans, Newsreader, Noto_Naskh_Arabic } from "next/font/google";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeScript } from "@/components/theme/theme-script";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker-registration";
import "./globals.css";

const editorial = Newsreader({ variable: "--font-editorial", subsets: ["latin"], style: ["normal", "italic"] });
const ui = DM_Sans({ variable: "--font-ui", subsets: ["latin"] });
const arabicQuran = Amiri({ variable: "--font-arabic-quran", subsets: ["arabic"], weight: ["400", "700"] });
const arabicNaskh = Noto_Naskh_Arabic({ variable: "--font-arabic-naskh", subsets: ["arabic"] });

export const metadata: Metadata = {
  title: { default: "DuaVault", template: "%s · DuaVault" },
  description: "Keep a personal collection of duas from screenshots and text. Read, reflect and practice at your own pace.",
  applicationName: "DuaVault",
  appleWebApp: { capable: true, title: "DuaVault", statusBarStyle: "default" },
  icons: { icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }], apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fff3e2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${ui.variable} ${editorial.variable} ${arabicQuran.variable} ${arabicNaskh.variable} h-full`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full">
        <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
        <Toaster position="top-center" toastOptions={{ className: "!rounded-md !border-border !bg-popover !text-popover-foreground" }} />
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
