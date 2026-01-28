import { createContext, ReactNode, useContext } from "react";
import { useSocket } from "../hooks/useSocket";

interface SocketContextProps {
  socket: any;
}

const SocketContext = createContext<SocketContextProps>({ socket: null });

export function SocketProvider({ children }: { children: ReactNode }) {
  const { socket } = useSocket({}); // inicializa UMA única vez

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocketContext() {
  return useContext(SocketContext);
}
