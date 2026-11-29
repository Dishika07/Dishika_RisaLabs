import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { generateMessage, GatewayError, RateLimitError } from "@lovable.dev/ai-gateway";
import { checkAppPassword } from "@/lib/app-password.server";

// The page sends Anthropic Messages-format turns and tools and runs the tool loop itself,
// so this route forwards them unchanged to Claude through the Lovable AI Gateway.
const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.unknown() })).min(1),
  tools: z.array(z.object({ name: z.string(), description: z.string().optional(), input_schema: z.unknown() })).optional(),
  fast: z.boolean().optional(),
});

type Payload = Parameters<typeof generateMessage<"anthropic/claude-opus-5-5">>[0];

export const Route = createFileRoute("/api/ai")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = checkAppPassword(request);
        if (denied) return denied;
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: { type: "invalid_request", message: "Bad request" } }, { status: 400 });
        const { messages, tools, fast } = parsed.data;
        const payload = {
          model: fast ? "anthropic/claude-sonnet-5-5" : "anthropic/claude-opus-5-5",
          max_tokens: 4096,
          messages,
          ...(tools && tools.length ? { tools } : {}),
        } as unknown as Payload;
        try {
          const res = await generateMessage(payload);
          return Response.json(res);
        } catch (e) {
          if (e instanceof RateLimitError) {
            return Response.json({ error: { type: "rate_limit_error", message: "Too many requests" } }, { status: 429 });
          }
          console.error("AI gateway error", e instanceof GatewayError ? e.code : String(e));
          return Response.json({ error: { type: "upstream_error", message: "The assistant is unavailable right now." } });
        }
      },
    },
  },
});
