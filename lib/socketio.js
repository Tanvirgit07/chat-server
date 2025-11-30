// // lib/socketio.js
// const { Server } = require("socket.io");

// let io;
// const userSocketMap = {};

// function initSocket(server) {
//   io = new Server(server, { cors: { origin: "*" } });

//   io.on("connection", (socket) => {
//     const userId = socket.handshake.query.userId;
//     console.log("User connected:", userId);

//     if (userId) userSocketMap[userId] = socket.id;

//     // Send current online users to all clients
//     io.emit("getOnlineUsers", Object.keys(userSocketMap));

//     socket.on("disconnect", () => {
//       console.log("User disconnected:", userId);
//       delete userSocketMap[userId];
//       io.emit("getOnlineUsers", Object.keys(userSocketMap));
//     });
//   });

//   return { io, userSocketMap };
// }

// // Getter functions for controllers
// function getIo() {
//   if (!io) throw new Error("Socket.io not initialized");
//   return io;
// }

// function getUserSocketMap() {
//   return userSocketMap;
// }

// module.exports = { initSocket, getIo, getUserSocketMap };





// lib/socketio.js

const { Server } = require("socket.io");

let io;
const userSocketMap = {};

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;
    console.log("User connected:", userId);

    // Store user socket
    if (userId && userId !== "undefined") {
      userSocketMap[userId] = socket.id;
      console.log(`→ ${userId} is online (socket: ${socket.id})`);
    }

    // Send updated online users list to ALL clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    // ==================== INCOMING CALL EVENTS ====================

    // 1. যখন কেউ কল করবে (Call button click)
    socket.on("call-request", (data) => {
      const { callerId, receiverId, roomName, isVideo } = data;

      console.log("Call Request →", { callerId, receiverId, roomName, isVideo });

      const receiverSocketId = userSocketMap[receiverId];

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("incoming-call", {
          callerId,
          roomName,
          isVideo,
        });
        console.log("→ incoming-call event sent to", receiverId);
      } else {
        console.log("Receiver offline or not connected:", receiverId);
      }
    });

    // 2. যখন রিসিভার Accept করবে
    socket.on("call-accept", ({ callerId, roomName }) => {
      const callerSocketId = userSocketMap[callerId];
      console.log("Call Accepted →", { callerId, roomName });

      if (callerSocketId) {
        io.to(callerSocketId).emit("call-accepted", { roomName });
      }
    });

    // 3. যখন রিসিভার Reject করবে
    socket.on("call-reject", ({ callerId }) => {
      const callerSocketId = userSocketMap[callerId];
      console.log("Call Rejected →", callerId);

      if (callerSocketId) {
        io.to(callerSocketId).emit("call-rejected");
      }
    });

    // ==================== DISCONNECT ====================
    socket.on("disconnect", () => {
      console.log("User disconnected:", userId);

      if (userId) {
        delete userSocketMap[userId];
        // Update online users list
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
      }
    });
  });

  return { io, userSocketMap };
}

// Getter functions (তোমার controller-এ ব্যবহার করো যদি লাগে)
function getIo() {
  if (!io) throw new Error("Socket.io not initialized!");
  return io;
}

function getUserSocketMap() {
  return userSocketMap;
}

module.exports = { initSocket, getIo, getUserSocketMap };