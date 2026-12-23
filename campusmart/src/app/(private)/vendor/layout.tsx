import { Desk } from "@/app/_components/desk";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Desk role="vendor">{children}</Desk>;
}
