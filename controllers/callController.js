// controllers/callController.js

const { createToken } = require("../lib/livekit");
const UserModel = require("../models/userModel");

const startCall = async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.user._id.toString();

    if (!receiverId) {
      return res.status(400).json({ success: false, message: "receiverId required" });
    }

    const roomName = [senderId, receiverId].sort().join("_") + "_call";
    const sender = await UserModel.findById(senderId).select("fullName");

    // এখানে await দিতেই হবে!
    const token = await createToken(roomName, senderId, sender?.fullName || "User");

    return res.json({
      success: true,
      roomName,
      token,                    // এবার string আসবেই
      livekitUrl: process.env.LIVEKIT_URL,
    });

  } catch (err) {
    console.error("Call Controller Error:", err);
    return res.status(500).json({ success: false, message: "Failed to start call" });
  }
};

module.exports = { startCall };