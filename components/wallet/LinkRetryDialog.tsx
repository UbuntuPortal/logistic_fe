"use client";
// "Retry linking" — the only supported recovery for an unlinked wallet.
// The backend re-checks/creates the fintech link for the signed-in logistics
// user; the frontend never creates a fintech account itself.

import { useState } from "react";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFintechResync } from "@/hooks/useFintechStatus";

interface LinkRetryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Pull the auth service's own diagnostic out of an error envelope. A 502 from
 * resync carries provisioning diagnostics, which is the only way to see why the
 * upstream UATB call failed without server logs. Never render anything that
 * looks like a bearer/JWT token.
 */
function serverMessage(error: unknown): string | null {
  if (!isAxiosError(error)) return null;
  const data = error.response?.data;
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  const candidates = [
    record.detail,
    record.message,
    (record.error as Record<string, unknown> | undefined)?.message,
  ];
  for (const candidate of candidates) {
    if (typeof candidate !== "string") continue;
    const text = candidate.trim();
    if (!text) continue;
    // A JWT is three dot-separated base64url segments; never display one.
    if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(text)) continue;
    return text;
  }
  return null;
}

function messageFor(error: unknown): string {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 400)
      return "That password doesn't match your logistics account.";
    if (status === 429)
      return "Too many linking attempts. Please try again later.";
    if (status === 502)
      return (
        serverMessage(error) ??
        "We couldn't finish linking your wallet. Please try again shortly."
      );
  }
  return (
    serverMessage(error) ?? "We couldn't link your wallet. Please try again."
  );
}

export function LinkRetryDialog({ open, onOpenChange }: LinkRetryDialogProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const resync = useFintechResync();

  const close = (next: boolean) => {
    if (!next) {
      // Never keep the logistics password in memory after the dialog closes.
      setPassword("");
      setError(null);
    }
    onOpenChange(next);
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      await resync.mutateAsync(password);
      toast.success("Your wallet account is linked.");
      close(false);
    } catch (err) {
      setError(messageFor(err));
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Link your wallet</DialogTitle>
          <DialogDescription>
            Confirm your logistics password so we can link your wallet account.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="wallet-link-password">Logistics password</Label>
            <Input
              id="wallet-link-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              required
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => close(false)}
              disabled={resync.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={resync.isPending || !password}>
              {resync.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Link wallet
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
