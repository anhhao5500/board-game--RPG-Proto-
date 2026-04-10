import { useState } from "react";
import Lobby from "./Pages/Lobby";
import Room from "./Pages/Room";

function App() {
  const [room, setRoom] = useState(null);

  return (
    <div>
      {!room ? (
        <Lobby onJoinRoom={setRoom} />
      ) : (
        <Room room={room} />
      )}
    </div>
  );
}

export default App;