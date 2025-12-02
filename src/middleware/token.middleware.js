import jwt from "jsonwebtoken";
import { verifyToken } from "../services/token.service.js";

const SECRET_KEY = process.env.JWT_SECRET || 'constraseña123';
export const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers["authorization"];

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: "Token no proporcionado",
                code: "NO_TOKEN"
            });
        }

        const parts = authHeader.split(" ");
        if (parts.length !== 2 || parts[0] !== "Bearer") {
            return res.status(401).json({
                success: false,
                message: "Formato de token inválido. Usa: Bearer <token>",
                code: "INVALID_TOKEN_FORMAT"
            });
        }

        const token = parts[1];

        try {
            const decoded = jwt.verify(token, SECRET_KEY, {
                algorithms: ['HS256']
            });

            req.user = decoded;
            next();

        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    message: "Token expirado",
                    code: "TOKEN_EXPIRED",
                    expiresAt: error.expiredAt
                });
            }

            if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({
                    success: false,
                    message: "Token inválido",
                    code: "INVALID_TOKEN"
                });
            }

            return res.status(401).json({
                success: false,
                message: "Error token",
                code: "TOKEN_VERIFICATION_ERROR",
                error: error.message
            });
        }

    } catch (error) {
        console.error("Error: ", error);
        return res.status(500).json({
            success: false,
            message: "Error interno del servidor",
            code: "SERVER_ERROR"
        });
    }
};

export const verifyTokenMiddleware = authMiddleware;

