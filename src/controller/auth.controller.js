import { connection } from "../services/mongoDb.service.js";
import { generateOTP, sendOTPEmail } from "../services/email.service.js";
import { storeOTP, getOTP, deleteOTP } from "../services/redis.service.js";
import { generateToken, getTokenExpirationSeconds } from "../services/token.service.js";
import bcryptjs from "bcryptjs";
import { ObjectId } from "mongodb";

export const login = async (req, res) => {
    try {
        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                success: false,
                message: "Correo y contraseña son requeridos",
                code: "MISSING_CREDENTIALS"
            });
        }

        const conn = await connection();
        const usuarioCollection = conn.collection("usuario");

        const usuario = await usuarioCollection.findOne({
            correo: correo
        });

        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: "Correo o contraseña inválidos",
                code: "INVALID_CREDENTIALS"
            });
        }

        const esValido = await bcryptjs.compare(password, usuario.password);

        if (!esValido) {
            return res.status(401).json({
                success: false,
                message: "Correo o contraseña inválidos",
                code: "INVALID_CREDENTIALS"
            });
        }

        const otp = generateOTP();

        await storeOTP(usuario.correo, otp);

        const emailSent = await sendOTPEmail(usuario.correo, otp);

        return res.status(200).json({
            success: true,
            message: "OTP enviado",
            code: "OTP_SENT",
            data: {
                correo: usuario.correo,
                nombre: usuario.nombre,
                requiresOTP: true,
                otpValiditySeconds: 300
            }
        });

    } catch (error) {
        console.error("Error: ", error);
        return res.status(500).json({
            success: false,
            message: "Error en el servidor",
            code: "SERVER_ERROR",
            error: error.message
        });
    }
};

export const verifyOtp = async (req, res) => {
    try {
        const { correo, otp } = req.body;

        if (!correo || !otp) {
            return res.status(400).json({
                success: false,
                message: "Correo y OTP son requeridos",
                code: "MISSING_OTP"
            });
        }

        const otpData = await getOTP(correo);

        if (!otpData) {
            return res.status(401).json({
                success: false,
                message: "OTP expirado o no existe",
                code: "OTP_EXPIRED"
            });
        }

        if (otpData.otp !== otp) {
            return res.status(401).json({
                success: false,
                message: "OTP inválido",
                code: "INVALID_OTP"
            });
        }

        const conn = await connection();
        const usuarioCollection = conn.collection("usuario");

        const usuario = await usuarioCollection.findOne({
            correo: correo
        });

        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: "Usuario no encontrado",
                code: "USER_NOT_FOUND"
            });
        }

        await deleteOTP(correo);

        const expiresIn = 300;
        const token = generateToken(usuario, expiresIn);

        const expiresAt = new Date(Date.now() + expiresIn * 1000);

        return res.status(200).json({
            success: true,
            message: "Autenticación exitosa",
            code: "AUTH_SUCCESS",
            data: {
                token: token,
                type: "Bearer",
                expiresIn: expiresIn,
                expiresAt: expiresAt.toISOString(),
                user: {
                    id: usuario._id.toString(),
                    nombre: usuario.nombre,
                    correo: usuario.correo,
                    rol: usuario.rol || "usuario"
                }
            }
        });

    } catch (error) {
        console.error("Error:", error);
        return res.status(500).json({
            success: false,
            message: "Error en el servidor",
            code: "SERVER_ERROR",
            error: error.message
        });
    }
};

export const getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        const conn = await connection();
        const usuarioCollection = conn.collection("usuario");

        const usuario = await usuarioCollection.findOne({
            _id: new ObjectId(userId)
        });

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: "Usuario no encontrado",
                code: "USER_NOT_FOUND"
            });
        }

        delete usuario.password;

        return res.status(200).json({
            success: true,
            message: "Perfil obtenido exitosamente",
            code: "PROFILE_RETRIEVED",
            data: {
                user: usuario
            }
        });

    } catch (error) {
        console.error("Error: ", error);
        return res.status(500).json({
            success: false,
            message: "Error en el servidor",
            code: "SERVER_ERROR",
            error: error.message
        });
    }
};

export const register = async (req, res) => {
    try {
        const { nombre, correo, password, passwordConfirm, pais } = req.body;
        if (!nombre || !correo || !password || !passwordConfirm) {
            return res.status(400).json({
                success: false,
                message: "Nombre, correo, contraseña y país son requeridos",
                code: "MISSING_FIELDS"
            });
        }

        if (password !== passwordConfirm) {
            return res.status(400).json({
                success: false,
                message: "Las contraseñas no coinciden",
                code: "PASSWORD_MISMATCH"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "La contraseña debe tener al menos 6 caracteres",
                code: "PASSWORD_TOO_SHORT"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(correo)) {
            return res.status(400).json({
                success: false,
                message: "El correo no es válido",
                code: "INVALID_EMAIL"
            });
        }

        const conn = await connection();
        const usuarioCollection = conn.collection("usuario");
        const usuarioExistente = await usuarioCollection.findOne({
            correo: correo
        });

        if (usuarioExistente) {
            return res.status(409).json({
                success: false,
                message: "El correo ya está registrado",
                code: "USER_ALREADY_EXISTS"
            });
        }

        const hashedPassword = await bcryptjs.hash(password, 10);
        const nuevoUsuario = {
            nombre,
            correo,
            password: hashedPassword,
            rol: "usuario",
            saldo: 100000, // Saldo inicial
            pais: pais || "Desconocido",
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const resultado = await usuarioCollection.insertOne(nuevoUsuario);

        return res.status(201).json({
            success: true,
            message: "Usuario registrado exitosamente",
            code: "USER_REGISTERED",
            data: {
                id: resultado.insertedId.toString(),
                nombre,
                correo,
                rol: "usuario",
                saldo: 100000,
                pais: pais || "Desconocido",
                message: "Ahora puedes hacer login con tu correo y contraseña"
            }
        });

    } catch (error) {
        console.error("Error: ", error);
        return res.status(500).json({
            success: false,
            message: "Error en el servidor",
            code: "SERVER_ERROR",
            error: error.message
        });
    }
};
