import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { checkAppPassword } from "@/lib/app-password.server";

const Body = z.object({
  op: z.enum(["list", "set", "delete"]),
  coll: z.string().regex(/^[A-Za-z_]{1,40}$/),
  id: z.string().regex(/^[A-Za-z0-9_-]{1,80}$/).optional(),
  body: z.record(z.string(), z.unknown()).optional(),
});

export const Route = createFileRoute("/api/store")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = checkAppPassword(request);
        if (denied) return denied;
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "Bad request" }, { status: 400 });
        const { op, coll, id, body } = parsed.data;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        if (op === "list") {
          const { data, error } = await supabaseAdmin.from("gc_docs").select("id, body").eq("coll", coll);
          if (error) return Response.json({ error: error.message }, { status: 500 });
          const docs: Record<string, unknown> = {};
          for (const r of data ?? []) docs[r.id] = r.body;
          return Response.json({ docs });
        }
        if (!id) return Response.json({ error: "Bad id" }, { status: 400 });
        if (op === "set") {
          const doc = body ?? {};
          if (JSON.stringify(doc).length > 250000) return Response.json({ error: "Document too large" }, { status: 413 });
          const { error } = await supabaseAdmin
            .from("gc_docs")
            .upsert({ coll, id, body: doc as never, updated_at: new Date().toISOString() });
          return error ? Response.json({ error: error.message }, { status: 500 }) : Response.json({ ok: true });
        }
        const { error } = await supabaseAdmin.from("gc_docs").delete().eq("coll", coll).eq("id", id);
        return error ? Response.json({ error: error.message }, { status: 500 }) : Response.json({ ok: true });
      },
    },
  },
});
