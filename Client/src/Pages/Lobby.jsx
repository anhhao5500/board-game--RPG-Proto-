import { useState, useEffect } from "react";
import socket from "../socket/socket";

function Lobby({ onJoinRoom }) {
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    socket.on("error_message", (msg) => {
      setError(msg);
    });

    socket.on("room_updated", (room) => {
      onJoinRoom(room);
    });

    return () => {
      socket.off("error_message");
      socket.off("room_updated");
    };
  }, []);

  const handleCreateRoom = () => {
    if (!name) {
      setError("Enter your name");
      return;
    }

    socket.emit("create_room", { name });
  };

  const handleJoinRoom = () => {
    if (!name || !roomCode) {
      setError("Enter name and room code");
      return;
    }

    socket.emit("join_room", {
      name,
      roomCode,
    });
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Lobby</h2>

      <div>
        <input
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <br />

      <button onClick={handleCreateRoom}>Create Room</button>

      <br /><br />

      <input
        placeholder="Room Code"
        value={roomCode}
        onChange={(e) => setRoomCode(e.target.value)}
      />

      <button onClick={handleJoinRoom}>Join Room</button>

      <p style={{ color: "red" }}>{error}</p>
    </div>
  );
}

export default Lobby;