import Link from "next/link";
export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="font-display text-7xl uppercase">Down for the count</h1>
      <p className="mt-2 text-mute">This page doesn’t exist.</p>
      <Link href="/" className="mt-6 inline-block text-blood">← Back to the corner</Link>
    </div>
  );
}
