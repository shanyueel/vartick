import type { Metadata, Viewport } from "next"
import "./globals.css"
import { Sidebar } from "@/components/features/sidebar"
import { Toaster } from "@/components/ui/toast"
import { NotificationPermissionPrompt } from "@/components/features/notification/permission-prompt"
import { ServiceWorkerRegistrar } from "@/components/features/pwa"
import { NavigationGuardProvider } from "@/components/features/navigation"

export const metadata: Metadata = {
  title: "VarTick",
  description: "A Pomodoro timer that learns why your day never goes to plan."
}

// Colours the browser chrome around the page. Separate from the manifest's
// theme_color, which colours the installed app.
export const viewport: Viewport = {
  themeColor: "#0a0e0d"
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="dark h-full antialiased bg-gray-975">
      <body className="flex flex-col items-center h-full min-h-full font-sans md:flex-row md:items-start">
        <NavigationGuardProvider>
          <main className="relative flex-1 w-full h-full px-4 py-8 overflow-auto">{children}</main>
          <Sidebar className="border-t md:-order-1 md:border-t-0 md:border-r" />
        </NavigationGuardProvider>
        <Toaster />
        <NotificationPermissionPrompt />
        <ServiceWorkerRegistrar />
      </body>
    </html>
  )
}
