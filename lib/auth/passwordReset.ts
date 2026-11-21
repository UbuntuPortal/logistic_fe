// Password recovery on the Auth service (admin FE guide, ADM-00):
//   POST /auth/password-reset/          { email }
//   POST /auth/password-reset/confirm/  { uid, token, new_password, confirm_password }
//
// Both run against NEXT_PUBLIC_AUTH_API_URL (authapi), not the platform API.
//
// OPEN CONTRACT ITEM: the guide names the confirm endpoint but not its body,
// and the auth service was unreachable (502) when this was written. The field
// names below follow the convention used by this team's other Django service
// (`new_password` + `confirm_password`) and are kept in RESET_CONFIRM_FIELDS so
// a correction is one edit. The link format in the reset email (where `uid`
// and `token` come from) must also be confirmed with the backend owner.

export const RESET_CONFIRM_FIELDS = {
  uid: "uid",
  token: "token",
  password: "new_password",
  confirm: "confirm_password",
} as const;

export class AuthRequestError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields: Record<string, string> = {}
  ) {
    super(message);
    this.name = "AuthRequestError";
  }
}

const authBase = () => process.env.NEXT_PUBLIC_AUTH_API_URL ?? "";

/** Flatten a DRF error body into one message plus per-field messages. */
function parseError(
  status: number,
  body: unknown,
  fallback: string
): AuthRequestError {
  const fields: Record<string, string> = {};
  let message = fallback;
  if (body && typeof body === "object") {
    for (const [key, value] of Object.entries(
      body as Record<string, unknown>
    )) {
      const text = Array.isArray(value)
        ? value.map(String).join(" ")
        : typeof value === "string"
          ? value
          : "";
      if (!text) continue;
      if (key === "detail" || key === "message" || key === "error")
        message = text;
      else if (key === "non_field_errors") message = text;
      else fields[key] = text;
    }
  }
  if (message === fallback && Object.keys(fields).length === 1)
    message = Object.values(fields)[0];
  return new AuthRequestError(message, status, fields);
}

async function post(path: string, body: unknown, fallback: string) {
  let resp: Response;
  try {
    resp = await fetch(`${authBase()}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AuthRequestError(
      "Could not reach the sign-in service. Check your connection and try again.",
      0
    );
  }
  if (resp.ok) return;
  const json = await resp.json().catch(() => null);
  throw parseError(
    resp.status,
    json,
    resp.status >= 500
      ? "The sign-in service is unavailable right now. Please try again shortly."
      : fallback
  );
}

/** Ask the Auth service to email a reset link. */
export const requestPasswordReset = (email: string) =>
  post(
    "/auth/password-reset/",
    { email: email.trim() },
    "Could not send the reset email."
  );

/** Set the new password using the uid/token from the reset link. */
export const confirmPasswordReset = (input: {
  uid: string;
  token: string;
  password: string;
  confirm: string;
}) =>
  post(
    "/auth/password-reset/confirm/",
    {
      [RESET_CONFIRM_FIELDS.uid]: input.uid,
      [RESET_CONFIRM_FIELDS.token]: input.token,
      [RESET_CONFIRM_FIELDS.password]: input.password,
      [RESET_CONFIRM_FIELDS.confirm]: input.confirm,
    },
    "Could not reset your password."
  );
