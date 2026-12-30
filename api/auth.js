import { db, send, method } from "../lib/db.js";
import { requireUser } from "../lib/auth.js";

export default async function handler(req, res) {
  if (!method(req, res, ["GET"])) return;
  try {
    const user = await requireUser(req, db());
    return send(res, 200, { user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role } });
  } catch (error) {
    const status = error.message === "Unauthorized" ? 401 : 503;
    return send(res, status, { user: null, error: status === 401 ? "Sign in to continue" : "Authentication service temporarily unavailable" });
  }
}
