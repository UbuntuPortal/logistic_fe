import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FINTECH_SESSION_EXPIRED_EVENT,
  FintechApiError,
  fintechFetch,
} from "@/lib/fintech/client";
import { useFintechStore } from "@/lib/fintech/store";

beforeEach(() => {
  useFintechStore.getState().setSession({
    status: "SUCCESS",
    linked: true,
    user: { id: "fintech-user", fullName: null, email: null },
    error: null,
    errorCode: null,
    linkedAt: null,
    lastAttemptAt: null,
    lastError: null,
    accessToken: "fintech-access",
  });
});

afterEach(() => {
  useFintechStore.getState().clear();
  vi.unstubAllGlobals();
});

describe("fintech API client", () => {
  it("calls the server proxy, not the bank, and sends no bearer from the browser", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response("[]", { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    await fintechFetch("/wallet/verto/wallets/");

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("/api/fintech/wallet/verto/wallets/");
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
  });

  it("serialises a JSON body for POST", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response("{}", { status: 201 })
    );
    vi.stubGlobal("fetch", fetchMock);

    await fintechFetch("/wallet/verto/wallets/create/", {
      method: "POST",
      body: { currency: "USD", type: "standard" },
    });

    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe('{"currency":"USD","type":"standard"}');
    expect((init?.headers as Record<string, string>)["Content-Type"]).toBe(
      "application/json"
    );
  });

  it("forwards FormData untouched so uploads keep their boundary", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response("{}", { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    const form = new FormData();
    form.append("document_type", "director_id");
    await fintechFetch("/kyb/upload", { method: "POST", body: form });

    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.body).toBe(form);
    expect(
      (init?.headers as Record<string, string>)["Content-Type"]
    ).toBeUndefined();
  });

  it("clears the wallet session and notifies on 401", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 401 }))
    );
    const onExpired = vi.fn();
    window.addEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);

    await expect(fintechFetch("/wallet/verto/wallets/")).rejects.toMatchObject({
      code: "SESSION_EXPIRED",
    });
    expect(useFintechStore.getState().session).toBeNull();
    expect(onExpired).toHaveBeenCalledTimes(1);

    window.removeEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);
  });

  it("maps a 503 to NOT_CONFIGURED with the proxy message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              error: {
                code: "NOT_CONFIGURED",
                message: "The wallet service is not configured.",
              },
            }),
            { status: 503, headers: { "Content-Type": "application/json" } }
          )
      )
    );

    await expect(fintechFetch("/wallet/verto/wallets/")).rejects.toMatchObject({
      status: 503,
      code: "NOT_CONFIGURED",
      message: "The wallet service is not configured.",
    });
  });

  it("surfaces non-auth failures without inventing data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 502 }))
    );

    await expect(fintechFetch("/wallet/verto/wallets/")).rejects.toBeInstanceOf(
      FintechApiError
    );
  });
});
