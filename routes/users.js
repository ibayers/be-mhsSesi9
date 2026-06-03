var express = require("express");
var router = express.Router();

const verifyToken = require("../middleware/auth");
const upload = require("../middleware/upload");
const jwt = require("jsonwebtoken");

const users = [
  {
    id: "1",
    name: "bryan",
    email: "bryan@gmail.com",
  },
  {
    id: "2",
    name: "carlos",
    email: "carlos@gmail.com",
  },
];

router.get("/get_all", async (req, res) => {
  try {
    // const query = await db.query(
    //   'SELECT * from users'
    // )
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

router.post("/login", (req, res) => {
  const { id } = req.body || {};

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "missing id",
    });
  }

  const user = users.find((u) => u.id === String(id));
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "invalid user",
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: "jwt_secret belum di setup",
    });
  }
  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1h",
    },
  );

  return res.status(200).json({
    success: true,
    token,
  });
});

router.get("/profile", verifyToken, async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
});

router.post(
  "/avatar",
  verifyToken,
  upload.single("photo"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "file tidak ada",
      });
    }
    const url = `${res.protocol}://$`;

    router.get("/:id", (req, res) => {
      const { id } = req.params;
      const user = users.find((u) => u.id === id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "user not found",
        });
      }
    });
  },
);

/* GET users listing. */
router.get("/", function (req, res, next) {
  res.send("respond with a resource");
});

module.exports = router;
