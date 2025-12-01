const multer = require("multer");
const path = require("path");
const fs = require("fs");

// uploads ফোল্ডার তৈরি করো (না থাকলে)
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads", { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.floor(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
      "audio/mpeg",
      "audio/mp3",
      "audio/wav",
      "audio/ogg",
      "audio/m4a",
      "audio/webm",           // ← এইটা যোগ করো (সবচেয়ে জরুরি)
  "audio/webm;codecs=opus", // ← এটাও যোগ করলে ১০০% সেফ
      "video/webm",
      "video/mp4",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type! Allowed: images & audio/video only"));
    }
  },
});

// এইটা সবচেয়ে নিরাপদ ও কাজ করে ১০০%
exports.uploadMedia = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "voice", maxCount: 1 },
]);

exports.uploadImageOnly = upload.single("image");