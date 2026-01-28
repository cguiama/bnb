// src/utils/eventBus.ts
import { EventEmitter } from "events";

// 🔥 Um eventBus simples e global
export const eventBus = new EventEmitter();

// aumenta limite para evitar warnings em produção
eventBus.setMaxListeners(50);
