import { Suspense } from "react";
import Registration from "./registration";
type Props = { searchParams: Promise<{ next?: string; role?: string }> };
async function Form({ searchParams }: Props) {
  const { next = "", role } = await searchParams;
  return (
    <Registration key={role} next={next} initialVendor={role === "vendor"} />
  );
}
export default function Page(props: Props) {
  return (
    <Suspense fallback={<div className="skeleton" />}>
      <Form {...props} />
    </Suspense>
  );
}
