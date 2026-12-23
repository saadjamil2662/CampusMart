"use client";
import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Store } from "lucide-react";
import { auth } from "@/actions";
import { useFormStatus } from "react-dom";
function Submit({ vendor }: { vendor: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending}>
      {pending ? "Creating account…" : vendor ? "Apply for a shop" : "Register"}
    </button>
  );
}
export default function Registration({
  initialVendor,
  next,
}: {
  initialVendor: boolean;
  next: string;
}) {
  const [vendor, set] = useState(initialVendor);
  return (
    <>
      <h1>Join campus</h1>
      <form action={auth.bind(null, true)}>
        <input type="hidden" name="next" value={next} />
        <fieldset className="roles">
          <legend>Account type</legend>
          <label>
            <input
              type="radio"
              name="role"
              value="buyer"
              checked={!vendor}
              onChange={() => set(false)}
            />
            <ShoppingBag size={19} />
            Buyer
          </label>
          <label>
            <input
              type="radio"
              name="role"
              value="vendor"
              checked={vendor}
              onChange={() => set(true)}
            />
            <Store size={19} />
            Vendor
          </label>
        </fieldset>
        {vendor && (
          <p className="apply-note">
            An admin will review your shop before you can publish listings. Sign
            in anytime to check your status.
          </p>
        )}
        <label>
          Name
          <input required name="name" autoComplete="name" maxLength={70} />
        </label>
        <label>
          Email
          <input
            required
            type="email"
            autoComplete="email"
            name="email"
            maxLength={200}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            minLength={8}
            maxLength={64}
            required
            name="password"
          />
        </label>
        {vendor && (
          <>
            <label>
              Shop name
              <input required name="shop" maxLength={80} />
            </label>
            <label>
              Shop description
              <textarea
                required
                name="description"
                maxLength={600}
                rows={3}
                placeholder="What do you sell and where can students collect it?"
              />
            </label>
          </>
        )}
        <Submit vendor={vendor} />
      </form>
      <Link href={"/login?next=" + encodeURIComponent(next)}>
        Already registered? Sign in
      </Link>
    </>
  );
}
