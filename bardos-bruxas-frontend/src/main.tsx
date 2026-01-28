// src/main.tsx
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import AppRoutes from "./routes/AppRoutes";
import { VendaProvider } from "./context/VendaContext";

import "./index.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <VendaProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </VendaProvider>
  </React.StrictMode>
);
