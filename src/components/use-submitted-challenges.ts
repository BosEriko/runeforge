"use client";

import { useEffect, useMemo, useState } from "react";
import { listSubmittedChallengeIds } from "@/app/actions";
import { useAuth } from "./auth-provider";

const inflight = new Map<string, Promise<string[]>>();

function fetchSubmitted(uid: string, getToken: () => Promise<string>) {
  let request = inflight.get(uid);
  if (!request) {
    request = getToken()
      .then(listSubmittedChallengeIds)
      .finally(() => inflight.delete(uid));
    inflight.set(uid, request);
  }
  return request;
}

export function useSubmittedChallenges() {
  const { user } = useAuth();
  const [state, setState] = useState<{ uid: string; ids: string[] } | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchSubmitted(user.uid, () => user.getIdToken())
      .then((ids) => {
        if (!cancelled) setState({ uid: user.uid, ids });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  return useMemo(() => new Set(state && user && state.uid === user.uid ? state.ids : []), [state, user]);
}
