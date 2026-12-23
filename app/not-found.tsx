import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page empty">
      <h1 className="title title--page">Page not found</h1>
      <p>The link may be old, or the address may have a typing mistake.</p>
      <Link className="button" href="/collection/">View the collection</Link>
    </div>
  );
}
