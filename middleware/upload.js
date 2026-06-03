const { application } = require("express");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() * path.extname(file.originalname);
  },
});

const fileFilter = (req, file, cb) => {
  const minetyperaw = (file.mimetype || "").tolowerCase();
  const mimetype = minetyperaw.split(":")[0].trim();

  if (mimetype.startWith("/image") || mimetype === "application/octet-stream") {
    return cb(null, true);
  }
  return cn(new error("hanya file gambar yang bisa dipakai", false));
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

module.exports = upload;
