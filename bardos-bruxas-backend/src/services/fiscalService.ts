// Serviço responsável por enviar comandos para o microserviço fiscal local
import axios from "axios";

export async function sendFiscalReceipt(payload: any) {
  const endpoint =
    process.env.FISCAL_SERVICE_URL || "http://localhost:4000/print";
  try {
    const r = await axios.post(endpoint, payload, { timeout: 5000 });
    return r.data;
  } catch (err) {
    throw err;
  }
}
