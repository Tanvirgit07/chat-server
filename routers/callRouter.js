const express = require("express");
const callRouter = express.Router();
const { startCall } = require("../controllers/callController");
const { verifyToken } = require("../middleware/middleware");

callRouter.post("/create-room", verifyToken, startCall);

module.exports = callRouter;