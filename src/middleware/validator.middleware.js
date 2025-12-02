import { validationResult } from "express-validator";

export const validate = (validations) => {
    return async (req, res, next) => {
        try {
            await Promise.all(
                validations.map(validation => validation.run(req))
            );

            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(422).json({
                    success: false,
                    errors: errors.array()
                });
            }

            next();
            
        } catch (error) {
            console.log("Error en validación:", error);
            res.status(500).json({
                success: false,
                error: "Error interno en validación"
            });
        }
    };
};