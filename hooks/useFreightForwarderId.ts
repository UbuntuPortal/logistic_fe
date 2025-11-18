import { useSession } from "next-auth/react";

/**
 * Hook to get the freight forwarder ID from the current session
 * Handles different possible session structures
 */
export const useFreightForwarderId = () => {
  const { data: session, status } = useSession();

  const isFreightForwarder = session?.user?.role === "freight_forwarder";
  const freightForwarderId =
    session?.user?.id ||
    session?.user?.freight_forwarder_id ||
    session?.user?.user_id;

  return {
    freightForwarderId: isFreightForwarder ? freightForwarderId : null,
    isFreightForwarder,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
  };
};
