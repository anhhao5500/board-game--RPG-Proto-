const { getRoom } = require("../room/roomManager");

function getAlivePlayers(room) {
  return room.players.filter((player) => player.alive);
}

function startGame(roomCode) {
  const room = getRoom(roomCode);

  if (!room) {
    return { error: "Room not found" };
  }

  if (room.state !== "waiting") {
    return { error: "Game already started" };
  }

  if (room.players.length < 2) {
    return { error: "Need at least 2 players to start" };
  }

  room.state = "playing";
  room.turnIndex = 0;
  room.currentPlayerId = room.players[0].id;
  room.winnerId = null;

  return { room };
}

function endTurn(roomCode) {
  const room = getRoom(roomCode);

  if (!room) {
    return { error: "Room not found" };
  }

  if (room.state !== "playing") {
    return { error: "Game is not in playing state" };
  }

  const alivePlayers = getAlivePlayers(room);

  if (alivePlayers.length <= 1) {
    room.state = "ended";
    room.winnerId = alivePlayers[0] ? alivePlayers[0].id : null;
    return { room };
  }

  let nextIndex = room.turnIndex;

  for (let i = 0; i < room.players.length; i++) {
    nextIndex = (nextIndex + 1) % room.players.length;

    if (room.players[nextIndex].alive) {
      room.turnIndex = nextIndex;
      room.currentPlayerId = room.players[nextIndex].id;
      return { room };
    }
  }

  return { room };
}

function getCurrentPlayer(room) {
  return room.players[room.turnIndex] || null;
}

module.exports = {
  startGame,
  endTurn,
  getCurrentPlayer,
};