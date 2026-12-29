const jwt = require("jsonwebtoken");
const prisma = require("./db");

function requireAuth(req, res, next) {
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"], issuer: "jbro-servicehub" });
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
  if (!Number.isInteger(Number(claims.sub))) {
    return res.status(401).json({ success: false, message: "Invalid token subject" });
  }
  prisma.user.findUnique({
    where: { id: Number(claims.sub) },
    select: { id: true, name: true, email: true, role: true }
  }).then((user) => {
    if (!user) return res.status(401).json({ success: false, message: "Account no longer exists" });
    req.user = user;
    next();
  }).catch(next);
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Insufficient permissions" });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
