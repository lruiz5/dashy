import { Compass } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Card index={1} className="items-center gap-3 py-16 text-center">
      <Compass size={28} className="text-accent-text" aria-hidden />
      <h1 className="font-heading text-3xl font-semibold">There is no page here</h1>
      <p className="text-md text-muted">The link may be old or mistyped.</p>
      <Link href="/today" className="mt-1 text-md font-semibold text-accent-text hover:underline">
        Go to Today
      </Link>
    </Card>
  );
}
