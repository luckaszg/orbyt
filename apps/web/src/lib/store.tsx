"use client"

import { createContext, useCallback, useContext, useMemo, useReducer } from "react"

import type { Decision, Decisions, NewsItem, Topic } from "./types"

/**
 * Client-side state for the whole app.
 *
 * Right now it starts empty and lives in memory (a refresh resets it).
 * Every place that should talk to your backend is marked with `TODO(backend)`.
 * The components only use the hook below (`useOrbyt`), so you can swap the
 * implementation (fetch, server actions, TanStack Query...) without touching the UI.
 */

type State = {
  topics: Topic[]
  news: NewsItem[]
  decisions: Decisions
  /** Stack of decided item ids, newest last, so the feed can undo. */
  history: string[]
}

type Action =
  | { type: "addTopic"; topic: Topic }
  | { type: "removeTopic"; topicId: string }
  | { type: "decide"; newsId: string; decision: Decision }
  | { type: "undo"; newsId: string }

function reducer(state: State, action: Action): State {
  switch (action.type) {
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

const initialState: State = {
  // TODO(backend): load the user's topics, today's news and existing decisions from your API.
  topics: [],
  news: [],
  decisions: {},
  history: [],
}

type OrbytContextValue = {
  topics: Topic[]
  /** News for topics the user still follows. */
  news: NewsItem[]
  decisions: Decisions
  pending: NewsItem[]
  accepted: NewsItem[]
  lastDecidedId: string | undefined
  topicById: (id: string) => Topic | undefined
  addTopic: (name: string) => { ok: true } | { ok: false; error: string }
  removeTopic: (topicId: string) => void
  /** Re-follow a topic that was just removed (used by "Undo"). */
  restoreTopic: (topic: Topic) => void
  decide: (newsId: string, decision: Decision) => void
  undo: (newsId: string) => void
}

const OrbytContext = createContext<OrbytContextValue | null>(null)

export const MAX_TOPIC_LENGTH = 40

export function OrbytProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const addTopic = useCallback<OrbytContextValue["addTopic"]>(
    (rawName) => {
      const name = rawName.trim().replace(/\s+/g, " ")
      if (!name) return { ok: false, error: "Type a topic first." }
      if (name.length > MAX_TOPIC_LENGTH)
        return { ok: false, error: `Keep it under ${MAX_TOPIC_LENGTH} characters.` }
      if (state.topics.some((t) => t.name.toLowerCase() === name.toLowerCase()))
        return { ok: false, error: `You already follow "${name}".` }

      // TODO(backend): POST the topic, then use the id the server returns.
      dispatch({
        type: "addTopic",
        topic: { id: crypto.randomUUID(), name, createdAt: new Date().toISOString() },
      })
      return { ok: true }
    },
    [state.topics],
  )

  const removeTopic = useCallback((topicId: string) => {
    // TODO(backend): DELETE the topic.
    dispatch({ type: "removeTopic", topicId })
  }, [])

  const restoreTopic = useCallback((topic: Topic) => {
    // TODO(backend): re-create (or un-delete) the topic.
    dispatch({ type: "addTopic", topic })
  }, [])

  const decide = useCallback((newsId: string, decision: Decision) => {
    // TODO(backend): persist the decision (accepted / skipped).
    dispatch({ type: "decide", newsId, decision })
  }, [])

  const undo = useCallback((newsId: string) => {
    // TODO(backend): delete the decision so the item is pending again.
    dispatch({ type: "undo", newsId })
  }, [])

  const value = useMemo<OrbytContextValue>(() => {
    const followed = new Set(state.topics.map((t) => t.id))
    const news = state.news
      .filter((n) => followed.has(n.topicId))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    const topicMap = new Map(state.topics.map((t) => [t.id, t]))

    return {
      topics: state.topics,
      news,
      decisions: state.decisions,
      pending: news.filter((n) => !state.decisions[n.id]),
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
