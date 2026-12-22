import css from "../page.module.css";
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className={css.enter}>{children}</div>;
}
