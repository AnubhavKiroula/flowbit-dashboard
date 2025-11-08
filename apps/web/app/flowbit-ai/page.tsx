"use client"

import { Sidebar } from "@/components/sidebar"
import { TopBar } from "@/components/top-bar"
import { Card } from "@/components/ui/card"

export default function FlowbitAIPage() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-auto p-6">
          <Card className="p-6">
            <h1 className="text-2xl font-bold mb-4">Flowbit AI</h1>
            <p className="text-muted-foreground">Flowbit AI functionality coming soon...</p>
          </Card>
        </main>
      </div>
    </div>
  )
}
