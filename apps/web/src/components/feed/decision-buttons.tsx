"use client"

import { CheckIcon, ExternalLinkIcon, Undo2Icon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

type Props = {
  onSkip: () => void
  onAccept: () => void
  onUndo?: () => void
  /** URL of the current card, for the "open" button. */
  openUrl?: string
  disabled?: boolean
}

function Shortcut({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="ml-1 rounded bg-background/20 px-1 font-mono text-[0.7rem]">{children}</kbd>
  )
}

export function DecisionButtons({ onSkip, onAccept, onUndo, openUrl, disabled }: Props) {
  const round = "rounded-full shadow-sm transition-transform active:scale-95"

  return (
    <div className="flex items-center justify-center gap-4 sm:gap-5">
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Undo last decision"
              className={cn(round, "size-11")}
              onClick={onUndo}
              disabled={!onUndo}
            />
          }
        >
          <Undo2Icon className="size-5" />
        </TooltipTrigger>
        <TooltipContent>
          Undo <Shortcut>Z</Shortcut>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Skip"
              className={cn(
                round,
                "size-16 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900 dark:hover:bg-rose-950",
              )}
              onClick={onSkip}
              disabled={disabled}
            />
          }
        >
          <XIcon className="size-7" />
        </TooltipTrigger>
        <TooltipContent>
          Skip <Shortcut>←</Shortcut>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="default"
              size="icon"
              aria-label="Save"
              className={cn(round, "size-16 bg-emerald-600 text-white hover:bg-emerald-700")}
              onClick={onAccept}
              disabled={disabled}
            />
          }
        >
          <CheckIcon className="size-7" />
        </TooltipTrigger>
        <TooltipContent>
          Save <Shortcut>→</Shortcut>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Open article in a new tab"
              className={cn(round, "size-11")}
              disabled={!openUrl}
              onClick={() => openUrl && window.open(openUrl, "_blank", "noopener,noreferrer")}
            />
          }
        >
          <ExternalLinkIcon className="size-5" />
        </TooltipTrigger>
        <TooltipContent>
          Open article <Shortcut>O</Shortcut>
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
