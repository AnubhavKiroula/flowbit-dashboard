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
      content: "Hi! I'm your data assistant. Ask me anything about your invoices, spending, or financial data. Note: AI service is currently under maintenance - responses are simulated.",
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
        throw new Error("Failed to get response from AI service")
      }

      const data = await response.json()

      // Add assistant response
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: `I've analyzed your query and generated the following SQL to retrieve the data:`,
        sql: data.sql_query,
        result: data.result_table,
        chartType: data.chart_type,
      }
      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error("Error calling AI service:", error)
      // Fallback: simulate AI response for demo purposes
      const mockSql = `SELECT vendor, SUM(amount) as total_spend FROM invoices WHERE status = 'Paid' GROUP BY vendor ORDER BY total_spend DESC LIMIT 5;`
      const mockResult = [
        { vendor: "Tech Solutions Inc", total_spend: 15420.50 },
        { vendor: "Office Supplies Co", total_spend: 8750.25 },
        { vendor: "Cloud Services Ltd", total_spend: 6230.75 },
        { vendor: "Marketing Agency", total_spend: 4590.00 },
        { vendor: "Consulting Partners", total_spend: 3120.80 }
      ]

      const fallbackMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: "AI service is currently under maintenance. Here's a simulated response for your query:",
        sql: mockSql,
        result: mockResult,
        chartType: "bar",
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
              {messages.find((m) => m.result)?.result ? (
                <pre className="whitespace-pre-wrap">
                  {JSON.stringify(messages.find((m) => m.result)?.result, null, 2)}
                </pre>
              ) : (
                <p className="text-muted-foreground">Query results will be displayed here...</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
