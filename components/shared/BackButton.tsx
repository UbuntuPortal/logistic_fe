"use client";

import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

function BackButton() {
  const router = useRouter();
  const pathname = usePathname();

  // Hide the back button on the activation catch-all route(s).
  // Activation URLs look like: /activate-account/<token...>
  if (pathname?.startsWith("/activate-account")) return null;

  return (
    <Button
      variant="outline"
      onClick={() => router.back()}
      className="flex items-center gap-2"
    >
      <ArrowLeft />
      Back
    </Button>
  );
}

export default BackButton;
