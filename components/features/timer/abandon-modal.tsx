"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { capitalizeFirstLetter } from "@/lib/utils/string"

const getEndModalContent = (isSessionStarted: boolean, isFocusSession: boolean) => {
  const action = isSessionStarted ? "end" : "skip"
  const session = isFocusSession ? "focus" : "break"
  const sessionTitle = capitalizeFirstLetter(session)

  return {
    title: `${capitalizeFirstLetter(action)} this ${session} session`,
    message: `Are you sure you want to ${action} this ${session}?`,
    confirmBtnText: isSessionStarted ? `End ${sessionTitle} Early` : `Skip ${sessionTitle}`,
    cancelBtnText: "Keep It"
  }
}

const getLeaveModalContent = (isSessionStarted: boolean, isFocusSession: boolean) => {
  const session = isFocusSession ? "focus" : "break"

  return {
    title: "Leave the timer?",
    message: isSessionStarted
      ? `This ${session} will end early, and a new cycle will start when you come back.`
      : "Your current cycle will be lost, and a new one will start when you come back.",
    confirmBtnText: "Leave Timer",
    cancelBtnText: "Stay"
  }
}

interface AbandonModalProps {
  open: boolean
  reason: "end" | "leave" // ending the current session, or leaving the page
  isSessionStarted: boolean
  isFocusSession: boolean
  willResume: boolean // whether cancelling resumes the timer
  onCancel: () => void
  onConfirm: () => void
}

export const AbandonModal = ({
  open,
  reason,
  isSessionStarted,
  isFocusSession,
  willResume,
  onCancel,
  onConfirm
}: AbandonModalProps) => {
  const getContent = reason === "leave" ? getLeaveModalContent : getEndModalContent
  const content = getContent(isSessionStarted, isFocusSession)

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel()
      }}
      disablePointerDismissal
    >
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{content.title}</DialogTitle>
        </DialogHeader>
        <p>{content.message}</p>
        <DialogFooter>
          <Button variant="ghost" onClick={onCancel}>
            {willResume ? "Resume Timer" : content.cancelBtnText}
          </Button>
          <Button size="lg" variant="secondary" onClick={onConfirm}>
            {content.confirmBtnText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
