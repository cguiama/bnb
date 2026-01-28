import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export default function verifyToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // ------------------------------
    // 1) Token pelo HEADER -> padrão
    // ------------------------------
    let token = "";

    const authHeader = req.headers["authorization"];
    if (authHeader) {
      const parts = authHeader.split(" ");
      if (parts.length === 2 && parts[0] === "Bearer") {
        token = parts[1];
      }
    }

    // ------------------------------
    // 2) Token pela QUERY -> p/ window.open()
    // ------------------------------
    if (!token && typeof req.query.token === "string") {
      token = req.query.token;
    }

    // ------------------------------
    // 3) Token por HEADER alternativo
    // ------------------------------
    if (!token && typeof req.headers["x-access-token"] === "string") {
      token = req.headers["x-access-token"] as string;
    }

    // Se ainda não achou token:
    if (!token) {
      return res.status(401).json({ error: "Token não fornecido" });
    }

    // Verificação do JWT
    const secret = process.env.JWT_SECRET || "default_secret";

    const decoded = jwt.verify(token, secret) as {
      id: string;
      email: string;
      name?: string;
      role?: string;
    };

    // Injeta user no req
    (req as any).user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name ?? "",
      role: decoded.role ?? "vendedor",
    };

    next();
  } catch (error) {
    console.error("Erro no verifyToken:", error);
    return res.status(403).json({ error: "Token inválido ou expirado" });
  }
}
