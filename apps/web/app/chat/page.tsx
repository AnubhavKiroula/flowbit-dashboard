import { Sidebar } from "@/components/sidebar"
import { TopBar } from "@/components/top-bar"
import { ChatContent } from "@/components/chat-content"

export default function ChatPage() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-auto">
          <ChatContent />
        </main>
      </div>
    </div>
  )
}
