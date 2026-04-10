import { useEffect, useState } from "react";
import socket from "../socket/socket";

function Room({ room: initialRoom }) {
  const [room, setRoom] = useState(initialRoom);

  const isHost = socket.id === room.hostId;

  useEffect(() => {
    socket.on("room_updated", (updatedRoom) => {
      setRoom(updatedRoom);
    });

    socket.on("game_started", (updatedRoom) => {
      setRoom(updatedRoom);
    });

    return () => {
      socket.off("room_updated");
      socket.off("game_started");
    };
  }, []);

  const handleStartGame = () => {
    socket.emit("start_game", { roomCode: room.id });
  };

  const handleEndTurn = () => {
    socket.emit("end_turn", { roomCode: room.id });
  };

  const currentPlayer = room.players.find(
    (p) => p.id === room.currentPlayerId
  );

  return (
    <div style={{ padding: 20 }}>
      <h2>Room: {room.id}</h2>

      <p>State: {room.state}</p>

      <h3>Players:</h3>
      {room.players.map((p) => (
        <div key={p.id}>
          {p.name} {p.id === room.hostId ? "(Host)" : ""}
        </div>
      ))}

      <br />

      {isHost && room.state === "waiting" && (
        <button onClick={handleStartGame}>Start Game</button>
      )}

      {room.state === "playing" && (
  <>
    <p>
      Current Turn: {currentPlayer ? currentPlayer.name : "Unknown"}
    </p>

    {socket.id === room.currentPlayerId && (
      <button onClick={handleEndTurn}>End Turn</button>
    )}
  </>
)}
    </div>
  );
}

export default Room;