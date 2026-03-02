interface AdminAccessInput {
  sessionEmail?: string | null;
  providedSecret?: string | null;
}

interface AdminAccessResult {
  authorized: boolean;
  configured: boolean;
  hasEmailAccess: boolean;
  hasSecretAccess: boolean;
}

function parseAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
}

export function resolveAdminAccess({
  sessionEmail,
  providedSecret,
}: AdminAccessInput): AdminAccessResult {
  const adminEmails = parseAdminEmails();
  const adminSecret = process.env.ADMIN_SECRET?.trim() ?? "";
  const normalizedEmail = (sessionEmail ?? "").trim().toLowerCase();

  const hasEmailAccess =
    adminEmails.length > 0 && normalizedEmail.length > 0
      ? adminEmails.includes(normalizedEmail)
      : false;

  const hasSecretAccess =
    adminSecret.length > 0 && (providedSecret ?? "") === adminSecret;

  const configured = adminEmails.length > 0 || adminSecret.length > 0;

  return {
    authorized: configured && (hasEmailAccess || hasSecretAccess),
    configured,
    hasEmailAccess,
    hasSecretAccess,
  };
}
