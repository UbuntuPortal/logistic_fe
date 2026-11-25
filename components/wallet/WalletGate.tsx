"use client";
// Wallet account state, rendered inside the embedded wallet shell.
//
// It answers one question from the backend — is this logistics user's fintech
// account linked? — and renders the matching state. Everything past linking
// (KYC, balances, transfers, escrow) needs endpoints the fintech platform has
// not published yet, so those screens say so instead of inventing data.
// See FINTECH_INTEGRATION_PLAN.md for the open contracts.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { WalletOverview } from "./WalletOverview";
import { WalletApprovalGate } from "./WalletApprovalGate";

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
      "Your wallet is linked, but the wallet service rejected our last sign-in attempt for it. Link it again with your logistics password to reconnect.",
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

export function WalletSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading wallet status">
      <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />
      <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
    </div>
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

/**
 * Shown when the wallet is linked but this session carries no usable fintech
 * access token (a login that predates the SSO block, or an expired one). The
 * only way to mint a fresh token is a new logistics sign-in, so that is the
 * single action offered.
 */
export function WalletSessionExpiredCard({
  title = "Wallet session expired",
  description = "Sign in again to reconnect your wallet. Your logistics data stays available.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <StateCard title={title} description={description}>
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

  // A fintech 401 after the coordinated server refresh failed asks the user
  // to go through the logistics sign-in flow again.
  useEffect(() => {
    const onExpired = () => setExpired(true);
    window.addEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);
    return () =>
      window.removeEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  if (authStatus === "loading") return <WalletSkeleton />;

  if (expired) return <WalletSessionExpiredCard />;

  // Prefer the freshly fetched status; fall back to the SSO snapshot only
  // until that request settles.
  const current: ClientFintechSession | null = statusQuery.isSuccess
    ? statusQuery.data
    : storeSession;

  if (statusQuery.isLoading && !current) return <WalletSkeleton />;

  if (statusQuery.isError && !current) {
    return (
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
    );
  }

  // A linked account also needs the SSO access token in this session; without
  // it every panel would 401 against the wallet service.
  const hasWalletToken = Boolean(
    storeSession?.hasCredentials || session?.fintech?.hasCredentials
  );

  if (current?.linked && current.status === "SUCCESS") {
    if (hasWalletToken) {
      return (
        <WalletApprovalGate>
          <WalletOverview />
        </WalletApprovalGate>
      );
    }

    // Linked, but no token: the link state alone cannot say why. The reason is
    // recorded by the auth service as `error` (e.g. AUTHENTICATION_FAILED when
    // its own bank sign-in was rejected); status may or may not echo it, so also
    // read the login snapshot the JWT was minted with.
    const failureCode =
      current.errorCode ??
      current.error ??
      session?.fintech?.errorCode ??
      session?.fintech?.error ??
      null;
    const failure =
      (failureCode &&
        failureCode in ERROR_STATES &&
        ERROR_STATES[failureCode as FintechErrorCode]) ||
      null;

    // Signing in again only helps when the failure is in this browser session;
    // when the backend recorded a reason, re-linking is the action that can
    // change it. Both are offered rather than guessing which one applies.
    return (
      <>
        <StateCard
          title={failure?.title ?? "Reconnect your wallet"}
          description={
            failure?.description ??
            "Your wallet is linked, but this session doesn't have wallet access. Link it again with your logistics password, or sign in again — your logistics data stays available."
          }
          reference={failureCode}
        >
          <Button onClick={() => setLinkDialogOpen(true)}>Retry linking</Button>
          <Button
            variant="outline"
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
          <Button variant="ghost" asChild>
            <Link href={`${basePath}/support`}>Contact support</Link>
          </Button>
        </StateCard>
        <LinkRetryDialog
          open={linkDialogOpen}
          onOpenChange={setLinkDialogOpen}
        />
      </>
    );
  }

  if (current?.status === "PENDING") {
    return (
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
    );
  }

  const errorState: ErrorState =
    (current?.errorCode && ERROR_STATES[current.errorCode]) || FALLBACK_ERROR;

  return (
    <>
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
    </>
  );
}

export default WalletGate;
