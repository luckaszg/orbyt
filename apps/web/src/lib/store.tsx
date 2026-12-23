"use client"

import { createContext, useCallback, useContext, useMemo, useReducer } from "react"
import { toast } from "sonner"

import { followTopic, saveDecision, unfollowTopic } from "./actions"
import type { Feed } from "./data"
import { parseTopicName } from "./topic-name"
import type { Decision, Decisions, NewsItem, Topic } from "./types"

/**
 * Client-side state for the unlocked app.
 *
 * It starts from the feed loaded on the server. Changes show up immediately, are saved
 * through server actions, and are rolled back if saving fails.
 */

type State = Feed & {
  /** Stack of decided item ids, newest last, so the feed can undo. */
  history: string[]
}

type Action =
  | { type: "setFeed"; feed: Feed }
  | { type: "addTopic"; topic: Topic }
  | { type: "removeTopic"; topicId: string }
  | { type: "decide"; newsId: string; decision: Decision }
  | { type: "undo"; newsId: string }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "setFeed":
      return { ...state, ...action.feed }
    case "addTopic":
      if (state.topics.some((t) => t.id === action.topic.id)) return state
      return { ...state, topics: [...state.topics, action.topic] }
    case "removeTopic":
      return { ...state, topics: state.topics.filter((t) => t.id !== action.topicId) }
    case "decide":
      return {
        ...state,
        decisions: { ...state.decisions, [action.newsId]: action.decision },
        history: [...state.history.filter((id) => id !== action.newsId), action.newsId],
      }
    case "undo": {
      const decisions = { ...state.decisions }
      delete decisions[action.newsId]
      return {
        ...state,
        decisions,
        history: state.history.filter((id) => id !== action.newsId),
      }
    }
  }
}

type OrbytContextValue = {
  topics: Topic[]
  /** The latest day of news for each followed topic. */
  today: NewsItem[]
  decisions: Decisions
  pending: NewsItem[]
  accepted: NewsItem[]
  lastDecidedId: string | undefined
  topicById: (id: string) => Topic | undefined
  addTopic: (name: string) => Promise<{ ok: true } | { ok: false; error: string }>
  removeTopic: (topic: Topic) => void
  /** Re-follow a topic that was just removed (used by "Undo"). */
  restoreTopic: (topic: Topic) => void
  decide: (newsId: string, decision: Decision) => void
  undo: (newsId: string) => void
}

const OrbytContext = createContext<OrbytContextValue | null>(null)

function saveOrRollBack(save: Promise<unknown>, rollBack: () => void) {
  save.catch(() => {
    rollBack()
    toast.error("Couldn't save that change. Please try again.")
  })
}

export function OrbytProvider({ feed, children }: { feed: Feed; children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { ...feed, history: [] })

  const addTopic = useCallback<OrbytContextValue["addTopic"]>(
    async (rawName) => {
      const parsed = parseTopicName(rawName)
      if (!parsed.ok) return parsed
      if (state.topics.some((t) => t.name.toLowerCase() === parsed.name.toLowerCase()))
        return { ok: false, error: `You already follow "${parsed.name}".` }

      try {
        const result = await followTopic(parsed.name)
        if (!result.ok) return result
        dispatch({ type: "setFeed", feed: result.feed })
        return { ok: true }
      } catch {
        return { ok: false, error: "Couldn't follow that topic. Please try again." }
      }
    },
    [state.topics],
  )

  const removeTopic = useCallback((topic: Topic) => {
    dispatch({ type: "removeTopic", topicId: topic.id })
    saveOrRollBack(unfollowTopic(topic.id), () => dispatch({ type: "addTopic", topic }))
  }, [])

  const restoreTopic = useCallback((topic: Topic) => {
    dispatch({ type: "addTopic", topic })
    saveOrRollBack(followTopic(topic.name), () => dispatch({ type: "removeTopic", topicId: topic.id }))
  }, [])

  const { decisions } = state
  const setDecision = useCallback(
    (newsId: string, next: Decision | null) => {
      const apply = (value: Decision | null | undefined) =>
        dispatch(value ? { type: "decide", newsId, decision: value } : { type: "undo", newsId })
      const previous = decisions[newsId]
      apply(next)
      saveOrRollBack(saveDecision(newsId, next), () => apply(previous))
    },
    [decisions],
  )

  const decide = useCallback(
    (newsId: string, decision: Decision) => setDecision(newsId, decision),
    [setDecision],
  )
  const undo = useCallback((newsId: string) => setDecision(newsId, null), [setDecision])

  const value = useMemo<OrbytContextValue>(() => {
    const topicMap = new Map(state.topics.map((t) => [t.id, t]))
    const news = state.news
      .filter((n) => topicMap.has(n.topicId))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

    // Saved stories from earlier days are loaded too, so pick out each topic's latest day.
    const latestDay = new Map<string, string>()
    for (const n of news) {
      if (n.fetchedFor > (latestDay.get(n.topicId) ?? "")) latestDay.set(n.topicId, n.fetchedFor)
    }
    const today = news.filter((n) => n.fetchedFor === latestDay.get(n.topicId))

    return {
      topics: state.topics,
      today,
      decisions: state.decisions,
      pending: today.filter((n) => !state.decisions[n.id]),
      accepted: news.filter((n) => state.decisions[n.id] === "accepted"),
      lastDecidedId: state.history.at(-1),
      topicById: (id) => topicMap.get(id),
      addTopic,
      removeTopic,
      restoreTopic,
      decide,
      undo,
    }
  }, [state, addTopic, removeTopic, restoreTopic, decide, undo])

  return <OrbytContext.Provider value={value}>{children}</OrbytContext.Provider>
}

export function useOrbyt() {
  const ctx = useContext(OrbytContext)
  if (!ctx) throw new Error("useOrbyt must be used inside <OrbytProvider>")
  return ctx
}
