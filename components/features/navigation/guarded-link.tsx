"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useNavigationGuardRef } from "./navigation-guard"

interface GuardedLinkProps extends Omit<React.ComponentProps<typeof Link>, "href" | "onNavigate"> {
  href: string
}

// A Link that lets the current page's navigation guard, if any, step in first.
export const GuardedLink = ({ href, ...props }: GuardedLinkProps) => {
  const pathname = usePathname()
  const guardRef = useNavigationGuardRef()

  return (
    <Link
      href={href}
      onNavigate={(event) => {
        const guard = guardRef.current

        if (!guard || href === pathname) return

        event.preventDefault()
        guard(href)
      }}
      {...props}
    />
  )
}
