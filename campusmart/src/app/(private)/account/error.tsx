"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <section>
      <h2>Could not load this section.</h2>
      <button onClick={reset}>Try again</button>
    </section>
  );
}
