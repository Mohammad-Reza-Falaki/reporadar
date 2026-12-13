import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold">404 — Not found</h1>
      <p className="mt-2 text-zinc-500">That repository doesn’t exist.</p>
      <Link href="/" className="mt-6 inline-block text-brand-600 hover:underline">
        ← Back to search
      </Link>
    </div>
  );
}
