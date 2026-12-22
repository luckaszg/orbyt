"use client"

import { motion, useMotionValue, useTransform, type PanInfo, type Variants } from "motion/react"
import { CheckIcon, XIcon } from "lucide-react"

import type { Decision, NewsItem } from "@/lib/types"

import { NewsCard } from "./news-card"

/** How far (px) or how fast (px/s) a drag must go to count as a decision. */
const SWIPE_OFFSET = 110
const SWIPE_VELOCITY = 550

const variants: Variants = {
  exit: (decision: Decision | undefined) => ({
    x: decision === "accepted" ? 640 : -640,
    rotate: decision === "accepted" ? 18 : -18,
    opacity: 0,
    transition: { duration: 0.32, ease: "easeIn" },
  }),
}

type Props = {
  item: NewsItem
  topicName: string
  /** 0 = top card (interactive), 1 and 2 = cards peeking behind it. */
  depth: number
  onDecide: (decision: Decision) => void
}

export function SwipeCard({ item, topicName, depth, onDecide }: Props) {
  const isTop = depth === 0
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-260, 260], [-12, 12])
  const acceptOpacity = useTransform(x, [24, SWIPE_OFFSET], [0, 1])
  const skipOpacity = useTransform(x, [-SWIPE_OFFSET, -24], [1, 0])

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > SWIPE_OFFSET || info.velocity.x > SWIPE_VELOCITY) onDecide("accepted")
    else if (info.offset.x < -SWIPE_OFFSET || info.velocity.x < -SWIPE_VELOCITY) onDecide("skipped")
  }

  return (
    <motion.div
      className="absolute inset-0 select-none"
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : 0,
        zIndex: 10 - depth,
        touchAction: "pan-y",
        cursor: isTop ? "grab" : "default",
      }}
      whileDrag={{ cursor: "grabbing" }}
      drag={isTop ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      variants={variants}
      initial={{ scale: 0.9, y: 40, opacity: 0 }}
      animate={{ scale: 1 - depth * 0.05, y: depth * 14, opacity: 1 }}
      exit="exit"
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      aria-hidden={!isTop}
      inert={!isTop}
    >
      <NewsCard item={item} topicName={topicName} />

      {isTop && (
        <>
          <motion.div
            style={{ opacity: acceptOpacity }}
            className="pointer-events-none absolute top-6 left-6 flex -rotate-12 items-center gap-1 rounded-lg border-2 border-emerald-500 bg-background/80 px-3 py-1 text-sm font-bold tracking-wide text-emerald-600 uppercase"
          >
            <CheckIcon className="size-4" /> Save
          </motion.div>
          <motion.div
            style={{ opacity: skipOpacity }}
            className="pointer-events-none absolute top-6 right-6 flex rotate-12 items-center gap-1 rounded-lg border-2 border-rose-500 bg-background/80 px-3 py-1 text-sm font-bold tracking-wide text-rose-600 uppercase"
          >
            <XIcon className="size-4" /> Skip
          </motion.div>
        </>
      )}
    </motion.div>
  )
}
