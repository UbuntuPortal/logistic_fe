import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockApi, TOKEN } from "@/test-utils/carrier";

// FE-02 — the shared authenticated API client.
//
// `handleUnauthorized` guards itself with a module-level flag so a burst of
// 401s signs out once. Each test therefore loads a fresh copy of the client.
// The next-auth spies are hoisted so they stay one instance across reloads.

const auth = vi.hoisted(() => {
  const sessionState: { data: unknown } = { data: null };
  return {
    sessionState,
    getSession: vi.fn(async () => sessionState.data),
    signOut: vi.fn(async () => undefined),
  };
});
vi.mock("next-auth/react", () => ({
  getSession: auth.getSession,
  signOut: auth.signOut,
}));

/** Await a rejection; fails the test if the promise resolves. */
const rejection = (p: Promise<unknown>) =>
  p.then(
    () => {
      throw new Error("expected the request to fail");
    },
    (e: unknown) =>
      e as Error & { status: number; fields: Record<string, string[]> }
  );

async function load() {
  vi.resetModules();
  auth.sessionState.data = {
    user: { accessToken: TOKEN, role: "carrier", carrierId: "carrier-msc" },
  };
  const client = await import("@/lib/logistics/api/client");
  return { auth, ...client };
}

beforeEach(() => {
  window.history.pushState({}, "", "/carrier/rates?status=pending");
});
afterEach(() => vi.unstubAllGlobals());

describe("fetchStrict", () => {
  it("sends the session's bearer token and parses JSON", async () => {
    const { fetchStrict } = await load();
    const api = mockApi({ "GET /logistics/rates/": { body: [{ id: "R-1" }] } });

    const data = await fetchStrict<{ id: string }[]>("/logistics/rates/", "x");

    expect(data).toEqual([{ id: "R-1" }]);
    expect(api.calls[0].headers.Authorization).toBe(`Bearer ${TOKEN}`);
    expect(api.calls[0].headers.Accept).toBe("application/json");
  });

  it("sends no Authorization header when there is no session", async () => {
    const { fetchStrict, auth } = await load();
    auth.sessionState.data = null;
    const api = mockApi({ "GET /logistics/rates/": { body: [] } });

    await fetchStrict("/logistics/rates/", "x");

    expect(api.calls[0].headers.Authorization).toBeUndefined();
  });

  it("never substitutes fallback data: a 500 throws with the server detail", async () => {
    const { fetchStrict, LogisticsApiError } = await load();
    mockApi({
      "GET /logistics/rates/": { status: 500, body: { detail: "DB down" } },
    });

    const err = await rejection(fetchStrict("/logistics/rates/", "fallback"));

    expect(err).toBeInstanceOf(LogisticsApiError);
    expect(err.status).toBe(500);
    expect(err.message).toBe("DB down");
  });

  it("uses the fallback message when the error body is not JSON", async () => {
    const { fetchStrict } = await load();
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () => new Response("<html>Bad gateway</html>", { status: 502 })
      )
    );

    const err = await rejection(
      fetchStrict("/logistics/rates/", "Could not load your rates")
    );

    expect(err.status).toBe(502);
    expect(err.message).toBe("Could not load your rates");
  });

  it("turns a dropped connection into a status-0 error with a clear message", async () => {
    const { fetchStrict, LogisticsApiError } = await load();
    mockApi({ "GET /logistics/rates/": { networkError: true } });

    const err = await rejection(fetchStrict("/logistics/rates/", "x"));

    expect(err).toBeInstanceOf(LogisticsApiError);
    expect(err.status).toBe(0);
    expect(err.message).toMatch(/could not reach/i);
  });

  it("a 403 is an access error, not a sign-out", async () => {
    const { fetchStrict, isForbidden, isUnauthorized, auth } = await load();
    mockApi({
      "GET /logistics/bookings/": {
        status: 403,
        body: { detail: "You do not have permission to perform this action." },
      },
    });

    const err = await rejection(fetchStrict("/logistics/bookings/", "x"));

    expect(isForbidden(err)).toBe(true);
    expect(isUnauthorized(err)).toBe(false);
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it("a 401 signs out and returns the user to the page they were on", async () => {
    const { fetchStrict, isUnauthorized, auth } = await load();
    mockApi({
      "GET /logistics/rates/": { status: 401, body: { detail: "expired" } },
    });

    const err = await rejection(fetchStrict("/logistics/rates/", "x"));

    expect(isUnauthorized(err)).toBe(true);
    expect(auth.signOut).toHaveBeenCalledTimes(1);
    expect(auth.signOut).toHaveBeenCalledWith({
      callbackUrl: `/login?callbackUrl=${encodeURIComponent(
        "/carrier/rates?status=pending"
      )}`,
    });
  });

  it("a burst of 401s signs out only once", async () => {
    const { fetchStrict, auth } = await load();
    mockApi({ "GET /logistics/rates/": { status: 401, body: {} } });

    await Promise.allSettled([
      fetchStrict("/logistics/rates/", "x"),
      fetchStrict("/logistics/rates/", "x"),
      fetchStrict("/logistics/rates/", "x"),
    ]);

    expect(auth.signOut).toHaveBeenCalledTimes(1);
  });
});

describe("fetchMutation", () => {
  it("POSTs a JSON body with the bearer token", async () => {
    const { fetchMutation } = await load();
    const api = mockApi({
      "POST /logistics/bookings/UPE-1/reject/": { body: { ref: "UPE-1" } },
    });

    await fetchMutation("/logistics/bookings/UPE-1/reject/", "x", {
      method: "POST",
      body: { reason: "No space" },
    });

    expect(api.calls[0].body).toEqual({ reason: "No space" });
    expect(api.calls[0].headers["Content-Type"]).toBe("application/json");
    expect(api.calls[0].headers.Authorization).toBe(`Bearer ${TOKEN}`);
  });

  it("keeps per-field validation errors for the form", async () => {
    const { fetchMutation, LogisticsApiError } = await load();
    mockApi({
      "POST /logistics/rates/": {
        status: 400,
        body: {
          base_rate: ["Ensure this value is greater than 0."],
          valid_until: ["Must be after valid_from."],
        },
      },
    });

    const err = await rejection(
      fetchMutation("/logistics/rates/", "Could not submit")
    );

    expect(err).toBeInstanceOf(LogisticsApiError);
    expect(err.status).toBe(400);
    expect(err.fields).toEqual({
      base_rate: ["Ensure this value is greater than 0."],
      valid_until: ["Must be after valid_from."],
    });
  });

  it("a 401 on a write also signs out", async () => {
    const { fetchMutation, auth } = await load();
    mockApi({ "POST /logistics/rates/": { status: 401, body: {} } });

    await fetchMutation("/logistics/rates/", "x").catch(() => undefined);

    expect(auth.signOut).toHaveBeenCalledTimes(1);
  });

  it("treats 204 as success with no body", async () => {
    const { fetchMutation } = await load();
    mockApi({ "POST /logistics/notifications/read-all/": { status: 204 } });

    await expect(
      fetchMutation("/logistics/notifications/read-all/", "x")
    ).resolves.toBeUndefined();
  });
});
