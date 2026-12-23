import Link from "next/link";
export default function Auth({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-page">
      <main className="auth">
        <Link className="brand" href="/">
          Campus<span>Mart</span>
        </Link>
        {children}
      </main>
    </div>
  );
}
