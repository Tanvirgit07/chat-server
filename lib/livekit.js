// backend/lib/livekit.js  ← পুরো ফাইলটা এমন করে দাও

const livekit = require("livekit-server-sdk");

const createToken = async (roomName, participantIdentity, participantName = "User") => {
  try {
    const at = new livekit.AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      {
        identity: participantIdentity,
        name: participantName,
      }
    );

    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
    });

    // এখানে await দিতেই হবে! না হলে Promise আসবে
    const jwt = await at.toJwt();

    console.log("LiveKit Token Generated ✅:", jwt.substring(0, 50) + "...");
    return jwt;

  } catch (error) {
    console.error("LiveKit Token Error ❌:", error.message);
    throw error;
  }
};

module.exports = { createToken };