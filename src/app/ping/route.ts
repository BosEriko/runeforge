import { revalidateTag } from "next/cache";
import { after, connection } from "next/server";
import { CHALLENGES_TAG } from "@/lib/catalog";
import { syncChallenges } from "@/lib/sync";

export async function GET() {
  await connection();
  after(async () => {
    if ((await syncChallenges()) > 0) revalidateTag(CHALLENGES_TAG, { expire: 0 });
  });
  return new Response("pong", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
