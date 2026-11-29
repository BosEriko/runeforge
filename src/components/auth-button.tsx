"use client";

import { useAuth } from "./auth-provider";

export function AuthButton() {
  const { user, loading, signIn, signOut } = useAuth();

  if (loading) return <span className="h-8 w-20" />;

  if (!user) {
    return (
      <button type="button" onClick={() => signIn().catch(console.error)} className="btn-primary">
        Sign in with GitHub
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {user.photoURL && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.photoURL} alt="" className="h-7 w-7 rounded-full" />
      )}
      <button type="button" onClick={() => signOut()} className="btn-ghost">
        Sign out
      </button>
    </div>
  );
}
