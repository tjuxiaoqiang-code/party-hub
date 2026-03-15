'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { RealtimeChannel } from '@supabase/supabase-js'

interface ChatRoomProps {
  userId: string
  listingId: string | null
  sellerId: string | null
}

export function ChatRoom({ userId, listingId, sellerId }: ChatRoomProps) {
  const [chats, setChats] = useState<{ id: string; listing_id: string; listing_title: string }[]>([])
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [messages, setMessages] = useState<{ id: string; sender_id: string; content: string; created_at: string }[]>([])
  const [input, setInput] = useState('')
  const [channel, setChannel] = useState<RealtimeChannel | null>(null)
  const supabase = createClient()

  // Load user's chats
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('chats')
        .select(`
          id,
          listing_id,
          listings(id, title)
        `)
        .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
        .order('updated_at', { ascending: false })
      const list =
        data?.map((c: { id: string; listing_id: string; listings: { title: string } | { title: string }[] | null }) => {
          const listing = Array.isArray(c.listings) ? c.listings[0] : c.listings
          return {
            id: c.id,
            listing_id: c.listing_id,
            listing_title: (listing as { title?: string })?.title ?? 'Listing',
          }
        }) ?? []
      setChats(list)

      if (listingId && sellerId && userId !== sellerId) {
        let { data: existing } = await supabase
          .from('chats')
          .select('id')
          .eq('listing_id', listingId)
          .eq('buyer_id', userId)
          .single()
        if (!existing) {
          const { data: created } = await supabase
            .from('chats')
            .insert({ listing_id: listingId, buyer_id: userId, seller_id: sellerId })
            .select('id')
            .single()
          existing = created
          if (created) {
            setChats((prev) => [
              { id: created.id, listing_id: listingId, listing_title: 'New chat' },
              ...prev,
            ])
          }
        }
        if (existing) setActiveChatId(existing.id)
      } else if (list[0]) {
        setActiveChatId(list[0].id)
      }
    }
    load()
  }, [userId, listingId, sellerId])

  // Load messages for active chat + subscribe realtime
  useEffect(() => {
    if (!activeChatId) {
      setMessages([])
      return
    }
    const load = async () => {
      const { data } = await supabase
        .from('messages')
        .select('id, sender_id, content, created_at')
        .eq('chat_id', activeChatId)
        .order('created_at', { ascending: true })
      setMessages(data ?? [])
    }
    load()

    const ch = supabase
      .channel(`messages:${activeChatId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `chat_id=eq.${activeChatId}` },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as typeof messages[0]])
        }
      )
      .subscribe()
    setChannel(ch)
    return () => {
      supabase.removeChannel(ch)
      setChannel(null)
    }
  }, [activeChatId])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || !activeChatId) return
    setInput('')
    await supabase.from('messages').insert({
      chat_id: activeChatId,
      sender_id: userId,
      content: text,
    })
  }

  if (chats.length === 0 && !listingId) {
    return (
      <p className="text-slate-500">
        No conversations yet. Message a seller from a listing page.
      </p>
    )
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 h-[500px]">
      <div className="w-full sm:w-64 border border-slate-200 rounded-xl overflow-hidden flex-shrink-0">
        {chats.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActiveChatId(c.id)}
            className={`w-full text-left px-4 py-3 border-b border-slate-100 last:border-0 ${
              activeChatId === c.id ? 'bg-primary-50 text-primary-800' : 'hover:bg-slate-50'
            }`}
          >
            <p className="font-medium truncate">{c.listing_title}</p>
          </button>
        ))}
      </div>
      <div className="flex-1 flex flex-col border border-slate-200 rounded-xl overflow-hidden bg-white">
        {activeChatId ? (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender_id === userId ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2 ${
                      m.sender_id === userId ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-900'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                    <p className={`text-xs mt-1 ${m.sender_id === userId ? 'text-primary-100' : 'text-slate-500'}`}>
                      {new Date(m.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
              className="flex gap-2 p-4 border-t border-slate-200"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-primary-600 px-4 py-2 font-medium text-white hover:bg-primary-700 transition"
              >
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500">
            Select a conversation
          </div>
        )}
      </div>
    </div>
  )
}
