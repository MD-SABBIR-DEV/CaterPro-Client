"use client";

import dynamic from "next/dynamic";

/**
 * Step 14: the AI widget is dynamic-imported (client-only) so it
 * never blocks first paint. Mounted once in the root layout, which
 * covers both public pages and the dashboard.
 */
const AiChatWidget = dynamic(
  () => import("./ai-chat-widget").then((m) => m.AiChatWidget),
  { ssr: false },
);

export function AiWidgetLoader() {
  return <AiChatWidget />;
}
