"use client";
// Wallet entry point, rendered inside the existing dashboard shell.
//
// It answers one question from the backend — is this logistics user's fintech
// account linked? — and renders the matching state. Everything past linking
// (KYC, balances, transfers, escrow) needs endpoints the fintech platform has
// not published yet, so those screens are intentionally not invented here.
// See FINTECH_INTEGRATION_PLAN.md for the open contracts.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { AlertCircle, Loader2, RefreshCw, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useFintechStatus } from "@/hooks/useFintechStatus";
import { FINTECH_SESSION_EXPIRED_EVENT } from "@/lib/fintech/client";
import { useFintechStore } from "@/lib/fintech/store";
import type {
  ClientFintechSession,
  FintechErrorCode,
} from "@/lib/fintech/types";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import { LinkRetryDialog } from "./LinkRetryDialog";

interface ErrorState {
  title: string;
  description: string;
  retryable: boolean;
}

const ERROR_STATES: Record<FintechErrorCode, ErrorState> = {
  INTEGRATION_DISABLED: {
    title: "Wallet isn't enabled for your account",
    description:
      "Wallet services aren't available for this account yet. Contact support if you believe you should have access.",
    retryable: false,
  },
  UNAVAILABLE: {
    title: "Wallet services are temporarily unavailable",
    description:
      "We couldn't reach the wallet service. Your logistics dashboard is unaffected — please try again shortly.",
    retryable: true,
  },
  REGISTRATION_REJECTED: {
    title: "We couldn't create your wallet",
    description:
      "Your wallet registration was rejected. Please contact support so we can help.",
    retryable: false,
  },
  ACCOUNT_LINK_CONFLICT: {
    title: "This account is linked elsewhere",
    description:
      "Your wallet is already linked to another account. Contact support to resolve the conflict.",
    retryable: false,
  },
  AUTHENTICATION_FAILED: {
    title: "We couldn't sign you in to your wallet",
    description:
      "Linking your wallet failed at authentication. Try linking again.",
    retryable: true,
  },
  INVALID_RESPONSE: {
    title: "Unexpected response from the wallet service",
    description:
      "The wallet service returned something we couldn't read. Try again, or contact support if it continues.",
    retryable: true,
  },
  MISSING_CREDENTIALS: {
    title: "Wallet linking needs your password",
    description:
      "We don't have the credentials needed to link your wallet. Try linking again.",
    retryable: true,
  },
};

const FALLBACK_ERROR: ErrorState = {
  title: "Wallet isn't connected",
  description:
    "We couldn't connect your wallet account. Try linking again, or contact support if it continues.",
  retryable: true,
};

function PageHeader() {
  return (
    <div className="mb-8">
      <h1 className="mb-2 text-2xl font-black text-gray-900">My Wallet</h1>
      <p className="text-base font-normal text-gray-600">
        Manage your funds and wallet services from your logistics dashboard.
      </p>
    </div>
  );
}

function WalletFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 p-8">
      <div className="mx-auto max-w-3xl">
        <PageHeader />
        {children}
      </div>
    </div>
  );
}

function WalletSkeleton() {
  return (
    <WalletFrame>
      <div
        className="space-y-4"
        role="status"
        aria-label="Loading wallet status"
      >
        <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />
        <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>
    </WalletFrame>
  );
}

function StateCard({
  title,
  description,
  reference,
  children,
}: {
  title: string;
  description: string;
  reference?: string | null;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <AlertCircle className="h-5 w-5 text-amber-600" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3">{children}</div>
        {reference && (
          <p className="text-xs text-gray-500">Reference: {reference}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function WalletGate() {
  const { data: session, status: authStatus } = useSession();
  const setSession = useFintechStore(state => state.setSession);
  const storeSession = useFintechStore(state => state.session);
  const basePath = useLogisticsBasePath();
  const statusQuery = useFintechStatus();
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [expired, setExpired] = useState(false);

  // Hydrate the separate fintech store from the SSO session once, so a page
  // refresh keeps the browser-side wallet session. The status query then
  // merges in the freshest link state.
  useEffect(() => {
    if (authStatus !== "authenticated") return;
    if (!useFintechStore.getState().session && session?.fintech) {
      setSession(session.fintech);
    }
  }, [authStatus, session, setSession]);

  // A fintech 401 means the wallet tokens are gone (no refresh contract yet);
  // ask the user to go through the logistics sign-in flow again.
  useEffect(() => {
    const onExpired = () => setExpired(true);
    window.addEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);
    return () =>
      window.removeEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  if (authStatus === "loading") return <WalletSkeleton />;

  if (expired) {
    return (
      <WalletFrame>
        <StateCard
          title="Wallet session expired"
          description="Sign in again to reconnect your wallet. Your logistics data stays available."
        >
          <Button
            onClick={() =>
              signOut({
                callbackUrl:
                  typeof window === "undefined"
                    ? "/login"
                    : window.location.pathname,
              })
            }
          >
            Sign in again
          </Button>
        </StateCard>
      </WalletFrame>
    );
  }

  // Prefer the freshly fetched status; fall back to the SSO snapshot only
  // until that request settles.
  const current: ClientFintechSession | null = statusQuery.isSuccess
    ? statusQuery.data
    : storeSession;

  if (statusQuery.isLoading && !current) return <WalletSkeleton />;

  if (statusQuery.isError && !current) {
    return (
      <WalletFrame>
        <StateCard
          title="We couldn't check your wallet"
          description="Wallet status is unavailable right now. Your logistics dashboard is unaffected."
        >
          <Button variant="outline" onClick={() => void statusQuery.refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Try again
          </Button>
          <Button variant="ghost" asChild>
            <Link href={`${basePath}/support`}>Contact support</Link>
          </Button>
        </StateCard>
      </WalletFrame>
    );
  }

  if (current?.linked && current.status === "SUCCESS") {
    return (
      <WalletFrame>
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Wallet className="h-5 w-5 text-primary" />
                  Wallet connected
                </CardTitle>
                <CardDescription>
                  {(current.user?.fullName ?? current.user?.email)
                    ? `Linked to ${current.user?.fullName ?? current.user?.email}.`
                    : "Your wallet account is linked to this logistics account."}
                </CardDescription>
              </div>
              <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                Linked
              </Badge>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Verification</CardTitle>
              <CardDescription>
                We can&apos;t display your verification status yet. Refresh to
                check again — you&apos;ll be able to use wallet services here as
                soon as it becomes available.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                onClick={() => void statusQuery.refetch()}
                disabled={statusQuery.isFetching}
              >
                {statusQuery.isFetching ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 h-4 w-4" />
                )}
                Refresh status
              </Button>
            </CardContent>
          </Card>
        </div>
      </WalletFrame>
    );
  }

  if (current?.status === "PENDING") {
    return (
      <WalletFrame>
        <StateCard
          title="Setting up your wallet"
          description="Your wallet account is being linked. This usually takes a few moments."
        >
          <Button
            variant="outline"
            onClick={() => void statusQuery.refetch()}
            disabled={statusQuery.isFetching}
          >
            {statusQuery.isFetching ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Check again
          </Button>
        </StateCard>
      </WalletFrame>
    );
  }

  const errorState: ErrorState =
    (current?.errorCode && ERROR_STATES[current.errorCode]) || FALLBACK_ERROR;

  return (
    <WalletFrame>
      <StateCard
        title={errorState.title}
        description={errorState.description}
        reference={current?.errorCode ?? current?.error}
      >
        {errorState.retryable && (
          <Button onClick={() => setLinkDialogOpen(true)}>Retry linking</Button>
        )}
        <Button variant="ghost" asChild>
          <Link href={`${basePath}/support`}>Contact support</Link>
        </Button>
      </StateCard>

      <LinkRetryDialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen} />
    </WalletFrame>
  );
}

export default WalletGate;
