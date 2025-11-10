"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send } from "lucide-react"

interface Message {
  id: string
  type: "user" | "assistant"
  content: string
  sql?: string
  result?: any[]
  chartType?: string
}

export function ChatContent() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "assistant",
      content: "Hi! I'm your data assistant. Ask me anything about your invoices, spending, or financial data.",
    },
  ])
  const [input, setInput] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!input.trim()) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: input,
    }
    setMessages((prev) => [...prev, userMessage])

    try {
      // Call the backend API
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/chat-with-data`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: input }),
      })

      if (!response.ok) {
        const txt = await response.text().catch(() => '')
        throw new Error(txt || `AI service error: ${response.status}`)
      }

      const data = await response.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: `Generated SQL and results ready.`,
        sql: data.sql_query,
        result: data.result_table,
        chartType: data.chart_type,
      }
      setMessages((prev) => [...prev, assistantMessage])
    } catch (error: any) {
      console.error("Error calling AI service:", error)
      const fallbackMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: `Error: ${error?.message || 'Unknown error'}`,
      }
      setMessages((prev) => [...prev, fallbackMessage])
    }

    setInput("")
  }

  return (
    <div className="p-6 flex gap-6 h-full">
      {/* Chat Section */}
      <div className="flex-1 flex flex-col">
        <Card className="flex-1 flex flex-col">
          <CardHeader>
            <CardTitle>Chat with Data</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col overflow-hidden">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.type === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <Input
                placeholder="Ask about your data..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSendMessage()
                  }
                }}
              />
              <Button onClick={handleSendMessage} size="icon">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SQL & Results Section */}
      <div className="w-96 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Generated SQL</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted p-3 rounded text-xs font-mono overflow-auto max-h-48">
              <code>{messages.find((m) => m.sql)?.sql || "SQL queries will appear here..."}</code>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted p-3 rounded text-xs max-h-48 overflow-auto">
              {(() => {
                const m = messages.find((m) => m.result)
                if (!m?.result || !Array.isArray(m.result) || m.result.length === 0) {
                  return <p className="text-muted-foreground">Query results will be displayed here...</p>
                }
                const cols = Object.keys(m.result[0])
                return (
                  <table className="w-full text-xs">
                    <thead>
                      <tr>
                        {cols.map(c => <th key={c} className="text-left pr-2 pb-1 border-b border-border">{c}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {m.result.slice(0,50).map((row, idx) => (
                        <tr key={idx} className="border-b border-border">
                          {cols.map(c => <td key={c} className="pr-2 py-1">{String(row[c])}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              })()}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
