import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import API from "../api/axios";
import { SOCKET_URL } from "../config";

export function useSocket(user) {
  const [socket, setSocket] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) {
      // Disconnect if user logs out
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocket(null);
      }
      return;
    }

    const newSocket = io(SOCKET_URL, {
      auth: (callback) => {
        API.post("/auth/socket-token")
          .then((response) => callback({ token: response.data.token }))
          .catch((error) => {
            console.error("Unable to authorize socket connection:", error);
            callback({ token: "" });
          });
      },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });

    newSocket.on("connect", () => {
      console.log("Socket connected:", newSocket.id);
    });

    newSocket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      socketRef.current = null;
    };
  }, [user]);

  return socket;
}
