import { createFileRoute, redirect } from "@tanstack/react-router";
import { createAssistantConversation, listAssistantConversations } from "@/lib/ai.functions";

export const Route = createFileRoute("/_authenticated/assistant/")({
  loader: async () => {
    const conversations = await listAssistantConversations();
    const first = conversations[0] ?? await createAssistantConversation();
    throw redirect({ to: "/assistant/$threadId", params: { threadId: first.id } });
  },
  component: () => null,
});