const generateRoomCode = require("../utils/generateCode");

const rooms = {};

function createUniqueRoomCode() {
  let code;
  do {
    code = generateRoomCode(6);
  } while (rooms[code]);

  return code;
}

function createRoom(socket, playerName) {
  const roomCode = createUniqueRoomCode();

  const newRoom = {
    id: roomCode,
    hostId: socket.id,
    players: [
      {
        id: socket.id,
        name: playerName,
        hp: 100,
        attack: 20,
        defense: 10,
        position: 0,
        alive: true,
      },
    ],
    state: "waiting", // waiting | playing | ended
    turnIndex: 0,
    currentPlayerId: socket.id,
    winnerId: null,
  };

  rooms[roomCode] = newRoom;
  return newRoom;
}

function joinRoom(roomCode, socket, playerName) {
  const room = rooms[roomCode];

  if (!room) {
    return { error: "Room not found" };
  }

  if (room.state !== "waiting") {
    return { error: "Game already started" };
  }

  const existing = room.players.find((p) => p.id === socket.id);
  if (existing) {
    return { room };
  }

  const newPlayer = {
    id: socket.id,
    name: playerName,
    hp: 100,
    attack: 20,
    defense: 10,
    position: 0,
    alive: true,
  };

  room.players.push(newPlayer);
  return { room };
}

function getRoom(roomCode) {
  return rooms[roomCode];
}

module.exports = {
  createRoom,
  joinRoom,
  getRoom,
};