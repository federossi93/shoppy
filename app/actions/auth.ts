"use server";

import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { registerSchema } from "@/lib/validations";
import { redirect } from "next/navigation";

type LoginState = { error?: string };

export async function login(
  prevState: unknown,
  formData: FormData,
): Promise<LoginState | undefined> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/",
    });
  } catch (error) {
    // su credenziali errate signIn lancia un AuthError → mostriamo il messaggio.
    // su successo lancia invece il redirect di Next (NON un AuthError): va
    // ri-lanciato, altrimenti il login riuscito non reindirizza.
    if (error instanceof AuthError) {
      return { error: "Email o password non corretti" };
    }
    throw error;
  }
}

type RegisterState = {
  errors?: {
    firstName?: string[];
    lastName?: string[];
    email?: string[];
    password?: string[];
    confirmPassword?: string[];
    terms?: string[];
  };
};

export async function register(
  prevState: unknown,
  formData: FormData,
): Promise<RegisterState | undefined> {
  const validatedFields = registerSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    terms: formData.get("terms"),
  });

  // se la validazione fallisce → ritorna gli errori e fermati
  if (!validatedFields.success) {
    return {
      errors: z.flattenError(validatedFields.error).fieldErrors,
    };
  }

  const { firstName, lastName, email, password } = validatedFields.data;

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        password: hashedPassword,
        acceptedTerms: true,
      },
    });
  } catch (error) {
    // P2002 = violazione di un campo @unique (qui: email già registrata)
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        errors: { email: ["Questa email è già registrata"] },
      };
    }
    throw error;
  }

  redirect("/login");
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}
