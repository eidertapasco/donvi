import { z } from "zod";

export const loginSchema = z.object({
    email: z.email({ error: "Correo inválido" }),
    password: z
        .string({ error: "Contraseña inválida" })
        .min(8, { error: "La contraseña debe tener al menos 8 caracteres" }),
});

// En mayúscula inicial (PascalCase) para diferenciar el tipo de la constante
export type LoginSchema = z.infer<typeof loginSchema>;
