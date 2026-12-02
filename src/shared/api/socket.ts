import { io } from "socket.io-client";
import { CONFIG } from "../config";
import { sessionStore } from "../lib/localStorage";

export const createSocket = () =>
  io(CONFIG.apiUrl, {
    autoConnect: false,
    auth: (send) => send({ token: sessionStore.read()?.user_token }),
  });
