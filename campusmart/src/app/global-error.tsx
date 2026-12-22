"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <html>
      <body>
        <h2>Could not load this section.</h2>
        <button onClick={reset}>Try again</button>
      </body>
    </html>
  );
}
