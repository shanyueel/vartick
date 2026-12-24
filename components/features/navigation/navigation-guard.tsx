"use client"

import { createContext, useContext, useEffect, useRef } from "react"

type NavigationGuard = (href: string) => void

const NavigationGuardContext = createContext<React.RefObject<NavigationGuard | null> | null>(null)

/*
  Lets a page ask before the user leaves it through a GuardedLink. The guard sits in a ref,
  so a page can replace it on every render without re-rendering the links.
 */
export const NavigationGuardProvider = ({ children }: { children: React.ReactNode }) => {
  const guardRef = useRef<NavigationGuard | null>(null)

  return <NavigationGuardContext value={guardRef}>{children}</NavigationGuardContext>
}

export const useNavigationGuardRef = () => {
  const guardRef = useContext(NavigationGuardContext)

  if (!guardRef) {
    throw new Error("Navigation guards must be used within NavigationGuardProvider")
  }

  return guardRef
}

export const useNavigationGuard = (guard: NavigationGuard | null) => {
  const guardRef = useNavigationGuardRef()

  useEffect(() => {
    guardRef.current = guard

    return () => {
      guardRef.current = null
    }
  }, [guardRef, guard])
}
