import jwt from "jsonwebtoken";

const SECRET_KEY = process.env.JWT_SECRET;

export const generateToken = (userData, expiresIn = 300) => {
    try {
        const token = jwt.sign(
            {
                userId: userData._id || userData.id,
                nombre: userData.nombre,
                correo: userData.correo,
                rol: userData.rol || 'usuario'
            },
            SECRET_KEY,
            {
                expiresIn: expiresIn, // Por defecto 5 minutos (300 segundos)
                algorithm: 'HS256'
            }
        );
        
        return token;
    } catch (error) {
        console.error('Error: ', error);
        throw error;
    }
};

export const verifyToken = (token) => {
    try {
        const decoded = jwt.verify(token, SECRET_KEY, {
            algorithms: ['HS256']
        });
        return decoded;
    } catch (error) {
        console.error('Error: ', error.message);
        throw error;
    }
};

export const getTokenExpirationSeconds = (expiresIn = 300) => {
    return expiresIn;
};
