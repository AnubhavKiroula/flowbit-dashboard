"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send } from "lucide-react"

interface Message {
  id: string
  type: "user" | "assistant"
  content: string
}

export function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", type: "assistant", content: "Hi! I'm Flowbit AI. Ask me anything about your data." },
  ])
  const [input, setInput] = useState("")
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages])

  const send = async () => {
    if (!input.trim()) return
    const user: Message = { id: Date.now().toString(), type: "user", content: input }
    setMessages((m) => [...m, user])
    try {
      const r = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/chat-with-data`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: input })
      })
      if (!r.ok) {
        const txt = await r.text().catch(() => '')
        throw new Error(txt || `AI error ${r.status}`)
      }
      const data = await r.json()
      const text = `SQL run: ${data.sql_query}\nRows: ${Array.isArray(data.result_table) ? data.result_table.length : 0}`
      setMessages((m) => [...m, { id: (Date.now()+1).toString(), type: 'assistant', content: text }])
    } catch (e: any) {
      setMessages((m) => [...m, { id: (Date.now()+1).toString(), type: 'assistant', content: `Error: ${e?.message || 'unknown'}` }])
    }
    setInput("")
  }

  return (
    <div className="p-6 h-full flex">
      <Card className="flex-1 flex flex-col">
        <CardHeader>
          <CardTitle>Flowbit AI</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <div className="flex-1 overflow-auto space-y-3">
            {messages.map(m => (
              <div key={m.id} className={`flex ${m.type==='user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-4 py-2 rounded-lg ${m.type==='user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  <pre className="whitespace-pre-wrap text-sm">{m.content}</pre>
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="mt-3 flex gap-2">
            <Input placeholder="Ask Flowbit AI..." value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter') send() }} />
            <Button size="icon" onClick={send}><Send className="w-4 h-4" /></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
