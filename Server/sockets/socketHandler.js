const { createRoom, joinRoom, getRoom } = require("../room/roomManager");
const { startGame, endTurn, getCurrentPlayer } = require("../game/gameManager");

module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("create_room", ({ name }) => {
      const room = createRoom(socket, name);

      socket.join(room.id);
      io.to(room.id).emit("room_updated", room);

      console.log(`Room created: ${room.id}`);
    });

    socket.on("join_room", ({ roomCode, name }) => {
      const result = joinRoom(roomCode, socket, name);

      if (result.error) {
        socket.emit("error_message", result.error);
        return;
      }

      const room = result.room;

      socket.join(room.id);
      io.to(room.id).emit("room_updated", room);

      console.log(`${name} joined room ${room.id}`);
    });

    socket.on("start_game", ({ roomCode }) => {
      const room = getRoom(roomCode);

      if (!room) {
        socket.emit("error_message", "Room not found");
        return;
      }

      if (room.hostId !== socket.id) {
        socket.emit("error_message", "Only host can start the game");
        return;
      }

      const result = startGame(roomCode);

      if (result.error) {
        socket.emit("error_message", result.error);
        return;
      }

      io.to(room.id).emit("game_started", room);
      io.to(room.id).emit("turn_changed", {
        currentPlayerId: room.currentPlayerId,
        currentPlayer: getCurrentPlayer(room),
        turnIndex: room.turnIndex,
      });

      console.log(`Game started in room ${room.id}`);
    });

    socket.on("end_turn", ({ roomCode }) => {
      const room = getRoom(roomCode);

      if (!room) {
        socket.emit("error_message", "Room not found");
        return;
      }

      if (room.state !== "playing") {
        socket.emit("error_message", "Game is not playing");
        return;
      }

      if (room.currentPlayerId !== socket.id) {
        socket.emit("error_message", "It is not your turn");
        return;
      }

      const result = endTurn(roomCode);

      if (result.error) {
        socket.emit("error_message", result.error);
        return;
      }

      io.to(room.id).emit("room_updated", room);

      if (room.state === "ended") {
        io.to(room.id).emit("game_over", {
          winnerId: room.winnerId,
        });
        return;
      }

      io.to(room.id).emit("turn_changed", {
        currentPlayerId: room.currentPlayerId,
        currentPlayer: getCurrentPlayer(room),
        turnIndex: room.turnIndex,
      });
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
};