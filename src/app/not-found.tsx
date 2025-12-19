import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">404</h1>
        <p className="text-[var(--muted)] mb-6">This deal page doesn't exist</p>
        <Link
          href="/"
          className="text-[var(--accent)] hover:underline"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
