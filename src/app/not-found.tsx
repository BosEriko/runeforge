import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-3 py-20 text-center">
      <h1 className="text-2xl font-bold">Not found</h1>
      <p className="text-muted">That challenge doesn&apos;t exist.</p>
      <Link href="/" className="text-accent hover:underline">
        Back to all challenges
      </Link>
    </div>
  );
}
