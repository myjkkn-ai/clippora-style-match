import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { UIMessage } from "ai";
import { Bot, MessageCirclePlus, Scissors } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Conversation, ConversationContent, ConversationEmptyState, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { PromptInput, PromptInputFooter, PromptInputSubmit, PromptInputTextarea } from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { createAssistantConversation, getAssistantMessages, listAssistantConversations, sendAssistantMessage, type AssistantConversation, type AssistantMessage } from "@/lib/ai.functions";

function toUiMessage(message: AssistantMessage): UIMessage {
  return { id: message.id, role: message.role, parts: [{ type: "text", text: message.content }] };
}

export function ClipporaAssistant({ threadId, initialMessages }: { threadId: string; initialMessages: AssistantMessage[] }) {
  const navigate = useNavigate();
  const createConversation = useServerFn(createAssistantConversation);
  const sendMessage = useServerFn(sendAssistantMessage);
  const loadThreads = useServerFn(listAssistantConversations);
  const loadMessages = useServerFn(getAssistantMessages);
  const [threads, setThreads] = useState<AssistantConversation[]>([]);
  const [messages, setMessages] = useState<AssistantMessage[]>(initialMessages);
  const [status, setStatus] = useState<"ready" | "submitted">("ready");
  const [error, setError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const uiMessages = useMemo(() => messages.map(toUiMessage), [messages]);

  useEffect(() => { void loadThreads().then(setThreads).catch(() => setError("Conversations could not be loaded.")); }, [loadThreads]);
  useEffect(() => { setMessages(initialMessages); textareaRef.current?.focus(); }, [initialMessages, threadId]);

  const newConversation = async () => {
    try {
      const thread = await createConversation();
      setThreads((current) => [thread, ...current]);
      await navigate({ to: "/assistant/$threadId", params: { threadId: thread.id } });
    } catch (caught) { setError(caught instanceof Error ? caught.message : "A new conversation could not be started."); }
  };

  const submit = async ({ text }: { text: string }) => {
    const content = text.trim();
    if (!content || status === "submitted") return;
    setError(""); setStatus("submitted");
    const optimistic: AssistantMessage = { id: `pending-${Date.now()}`, role: "user", content, createdAt: new Date().toISOString() };
    setMessages((current) => [...current, optimistic]);
    try {
      const assistant = await sendMessage({ data: { conversationId: threadId, message: content } });
      setMessages((current) => [...current.filter((message) => message.id !== optimistic.id), { ...optimistic, id: `user-${Date.now()}` }, assistant]);
      const updated = await loadThreads(); setThreads(updated);
    } catch (caught) { setMessages((current) => current.filter((message) => message.id !== optimistic.id)); setError(caught instanceof Error ? caught.message : "Clippora Assistant could not reply. Please try again."); }
    finally { setStatus("ready"); window.setTimeout(() => textareaRef.current?.focus(), 0); }
  };

  return <div className="flex min-h-[calc(100vh-1rem)] flex-col bg-soft pb-5">
    <header className="flex items-center justify-between border-b border-border bg-card px-5 py-4">
      <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-primary"><Scissors className="h-5 w-5" /></span><div><h1 className="font-display text-xl font-bold">Clippora Assistant</h1><p className="text-xs text-muted-foreground">Your personal accessory stylist</p></div></div>
      <Button aria-label="Start new conversation" onClick={newConversation} size="icon" variant="secondary"><MessageCirclePlus className="h-4 w-4" /></Button>
    </header>
    <div className="flex min-h-0 flex-1 flex-col md:grid md:grid-cols-[15rem_1fr]">
      <aside className="no-scrollbar flex gap-2 overflow-x-auto border-b border-border bg-card/60 p-3 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
        {threads.map((thread) => <Link key={thread.id} to="/assistant/$threadId" params={{ threadId: thread.id }} className={`max-w-56 shrink-0 truncate rounded-xl px-3 py-2 text-xs font-bold ${thread.id === threadId ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{thread.title}</Link>)}
      </aside>
      <main className="flex min-h-0 flex-1 flex-col">
        <Conversation className="min-h-[48vh] flex-1"><ConversationContent>
          {uiMessages.length === 0 ? <ConversationEmptyState title="How can I style your day?" description="Ask about clips, colours, gifts, orders or accessories for any occasion." icon={<Bot className="h-8 w-8 text-primary" />} /> : uiMessages.map((message) => <Message key={message.id} from={message.role}><MessageContent>{message.parts.map((part, index) => part.type === "text" ? <MessageResponse key={`${message.id}-${index}`}>{part.text}</MessageResponse> : null)}</MessageContent></Message>)}
          {status === "submitted" && <Message from="assistant"><MessageContent><Shimmer>Finding a lovely match...</Shimmer></MessageContent></Message>}
        </ConversationContent><ConversationScrollButton /></Conversation>
        <div className="border-t border-border bg-card p-4">{error && <p role="status" className="mb-3 rounded-xl bg-destructive/10 p-3 text-xs font-semibold text-destructive">{error}</p>}<PromptInput onSubmit={submit}><PromptInputTextarea ref={textareaRef} disabled={status === "submitted"} placeholder="Ask about an accessory or your order..." /><PromptInputFooter className="justify-end"><PromptInputSubmit disabled={status === "submitted"} status={status === "submitted" ? "submitted" : "ready"} /></PromptInputFooter></PromptInput></div>
      </main>
    </div>
  </div>;
}