import { createFileRoute } from "@tanstack/react-router";
import { ClipporaAssistant } from "@/components/clippora-assistant";
import { getAssistantMessages } from "@/lib/ai.functions";

export const Route = createFileRoute("/_authenticated/assistant/$threadId")({
  loader: ({ params }) => getAssistantMessages({ data: { conversationId: params.threadId } }),
  head: () => ({ meta: [
    { title: "Clippora Assistant — Hair Accessory Help" },
    { name: "description", content: "Get personalised Clippora hair accessory suggestions and shopping help." },
    { property: "og:title", content: "Clippora Assistant" },
    { property: "og:description", content: "Personal styling and shopping help for Clippora customers." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AssistantPage,
});

function AssistantPage() {
  const { threadId } = Route.useParams();
  const messages = Route.useLoaderData();
  return <ClipporaAssistant key={threadId} threadId={threadId} initialMessages={messages} />;
}