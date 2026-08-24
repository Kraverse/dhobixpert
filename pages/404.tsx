import Link from "next/link";

export default function LegacyNotFound() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "2rem", background: "#fafcfc", color: "#102b46" }}>
      <section style={{ textAlign: "center" }}>
        <p style={{ fontSize: "0.75rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "#4f7882" }}>DhobyExpert</p>
        <h1 style={{ marginTop: "1rem", fontFamily: "Georgia, serif", fontSize: "2.5rem" }}>Page not found.</h1>
        <Link href="/" style={{ display: "inline-block", marginTop: "1.5rem", borderRadius: "0.85rem", padding: "0.85rem 1.1rem", background: "#1d67e8", color: "white", fontWeight: 800 }}>Return home</Link>
      </section>
    </main>
  );
}
