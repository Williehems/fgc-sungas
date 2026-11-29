"use client";

// Last-resort boundary: it replaces the root layout, so it must render its own
// <html>/<body> and cannot rely on the intl provider, fonts or globals being
// available. Plain, branded, English — better than a white stack-trace page.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1f2a37",
          color: "#f7f7f7",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "2rem",
        }}
      >
        <div>
          <p style={{ color: "#EE3B41", fontWeight: 700, letterSpacing: "0.2em" }}>
            FGC SUNGAS
          </p>
          <h1 style={{ fontSize: "1.75rem", margin: "0.75rem 0" }}>
            Something went wrong
          </h1>
          <p style={{ color: "rgba(247,247,247,0.7)", maxWidth: 420 }}>
            The page could not be displayed. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              padding: "0.75rem 1.75rem",
              borderRadius: 999,
              border: 0,
              background: "#EE3B41",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          {error.digest ? (
            <p style={{ marginTop: "1rem", fontSize: 12, opacity: 0.45 }}>
              Ref: {error.digest}
            </p>
          ) : null}
        </div>
      </body>
    </html>
  );
}
