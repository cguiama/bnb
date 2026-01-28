import { BrowserRouter as Router } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { VendaProvider } from "./context/VendaContext";
import { SocketProvider } from "./context/SocketContext";

export default function App() {
  return (
    <SocketProvider>
      <VendaProvider>
        <Router>
          <AppRoutes />
        </Router>
      </VendaProvider>
    </SocketProvider>
  );
}
