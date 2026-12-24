"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { saveActiveTimer } from "@/lib/db/active-timer"
import { Timer } from "@/lib/timer"
import type { TimerStatus } from "@/lib/timer/type"
import { useNavigationGuard } from "@/components/features/navigation"
import { AbandonModal } from "@/components/features/timer/abandon-modal"
import { Button } from "@/components/ui/button"

interface TimerControlsProps {
  currentSessionIdx: number
  timer: Timer
  status: TimerStatus
  updateTimerView: () => Promise<void>
  endCurrentSession: () => Promise<void>
  nextSession: () => Promise<void>
  restartSession: () => Promise<void>
  isFocusSession: boolean
  isLastSession: boolean
  isCycleNotStarted: boolean
  isCycleEnded: boolean
}

export const TimerControls = ({
  currentSessionIdx,
  timer,
  status,
  updateTimerView,
  endCurrentSession,
  nextSession,
  restartSession,
  isFocusSession,
  isLastSession,
  isCycleNotStarted,
  isCycleEnded
}: TimerControlsProps) => {
  const handleStart = async () => {
    const latestStatus = timer.getCurrent().status

    if (latestStatus === "pending") {
      timer.start()
    }

    await updateTimerView()
    await saveActiveTimer({
      sessionIdx: currentSessionIdx,
      timerState: timer.snapshot()
    })
  }

  const handlePause = async () => {
    const latestStatus = timer.getCurrent().status

    if (latestStatus === "running") {
      timer.pause()
    }

    await updateTimerView()
    await saveActiveTimer({
      sessionIdx: currentSessionIdx,
      timerState: timer.snapshot()
    })
  }

  const handleResume = async () => {
    const latestStatus = timer.getCurrent().status

    if (latestStatus === "paused") {
      timer.resume()
    }

    await updateTimerView()
    await saveActiveTimer({
      sessionIdx: currentSessionIdx,
      timerState: timer.snapshot()
    })
  }

  const handleNext = async () => {
    if (isLastSession) {
      await endCurrentSession()
    } else {
      await nextSession()
    }

    await updateTimerView()
  }

  const handleReset = async () => {
    if (isCycleEnded) {
      await restartSession()
    }

    await updateTimerView()
  }

  /*
    Abandon Confirmation. One modal, opened in two ways: by ending the current session,
    or by leaving the page, which discards the timer.
   */
  const router = useRouter()
  const [abandonModalOpen, setAbandonModalOpen] = useState(false)
  const [resumeOnCancel, setResumeOnCancel] = useState(false)
  const [leaveHref, setLeaveHref] = useState<string | null>(null) // null when ending a session

  const isCycleInProgress = !isCycleNotStarted && !isCycleEnded
  const isSessionStarted = status !== "pending"
  const isLeaving = leaveHref !== null

  // Open: the timer pauses while the modal asks.
  const openAbandonModal = async () => {
    setResumeOnCancel(status === "running")
    await handlePause()
    setAbandonModalOpen(true)
  }

  const handleEndRequest = async () => {
    setLeaveHref(null)
    await openAbandonModal()
  }

  const handleLeaveRequest = async (href: string) => {
    setLeaveHref(href)
    await openAbandonModal()
  }

  useNavigationGuard(isCycleInProgress ? handleLeaveRequest : null)

  // Close: go back to the timer, end the session, or leave the page.
  const handleCancel = async () => {
    setAbandonModalOpen(false)
    if (resumeOnCancel) await handleResume()
  }

  const handleConfirmEnd = async () => {
    setAbandonModalOpen(false)
    await handleNext()
  }

  const handleConfirmLeave = async () => {
    setAbandonModalOpen(false)

    if (isSessionStarted) await endCurrentSession()

    if (leaveHref) router.push(leaveHref)
  }

  return (
    <div className="flex flex-col justify-center items-stretch gap-4 md:flex-row md:items-center md:gap-2">
      {status === "pending" && (
        <Button size="xl" variant="secondary" onClick={handleStart}>
          {isFocusSession ? "Start Focus" : "Start Break"}
        </Button>
      )}

      {status === "running" && (
        <Button size="xl" variant="secondary" onClick={handlePause}>
          Pause
        </Button>
      )}

      {status === "paused" && (
        <Button size="xl" variant="secondary" onClick={handleResume}>
          Resume
        </Button>
      )}

      {isCycleEnded && (
        <Button size="xl" variant="secondary" onClick={handleReset}>
          Start a new Cycle
        </Button>
      )}

      {isCycleInProgress && (
        <Button size="sm" variant="ghost" onClick={handleEndRequest}>
          {isSessionStarted ? "End" : "Skip"} {isFocusSession ? "Focus" : "Break"}
        </Button>
      )}

      <AbandonModal
        open={abandonModalOpen}
        reason={isLeaving ? "leave" : "end"}
        isSessionStarted={isSessionStarted}
        isFocusSession={isFocusSession}
        willResume={resumeOnCancel}
        onCancel={handleCancel}
        onConfirm={isLeaving ? handleConfirmLeave : handleConfirmEnd}
      />
    </div>
  )
}
