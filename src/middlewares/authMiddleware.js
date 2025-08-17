const jwt = require("jsonwebtoken");
const { errorResponse } = require("../utils/responseFormatter");

// Middleware to authenticate user using JWT
module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return errorResponse(res, "Unauthorized", 401);
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });
    if (!user) return errorResponse(res, "User not found", 404);

    req.user = decoded;
    next();
  } catch {
    return errorResponse(res, "Invalid or expired token", 403);
  }
};
