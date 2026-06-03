const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) {
    return res.status(401).json({
      message: "token tidak ada",
    });
  }
  try {
    const decode = jwt.verify(
      token.replace("Bearer ", ""),
      process.env.JWT_SECRET,
    );

    req.user = decode;
    next();
  } catch (error) {
    return res.status(403).json({
      message: "token tidak valid",
    });
  }
};

module.exports = verifyToken;
    