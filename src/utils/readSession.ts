import { jwtDecode, type JwtPayload } from "jwt-decode";

interface SessionClaims extends JwtPayload {
  roles?: string[];
}

// Apenas para navegação. A API continua responsável por validar a assinatura.
export function readSession(token?: string) {
  if (!token || token.split(".").length !== 3) return null;
  try {
    const claims = jwtDecode<SessionClaims>(token);
    if (!claims || typeof claims !== "object" || Array.isArray(claims)) return null;
    if (claims.exp !== undefined &&
        (!Number.isFinite(claims.exp) || claims.exp * 1000 <= Date.now())) {
      return null;
    }
    const role = Array.isArray(claims.roles) ? claims.roles[0] : null;
    return { role: typeof role === "string" ? role.toUpperCase() : null };
  } catch {
    return null;
  }
}
