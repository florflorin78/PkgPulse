import jwt from "jsonwebtoken";

// Protects a route: it needs the header "Authorization: Bearer <token>"
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ error: "Login required" });
  }

  try {
    // only HS256, the algorithm used by createToken (a token with "alg: none" is refused)
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    // the only id of the user we trust: it comes from the signed token
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}
