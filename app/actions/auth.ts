"use server";

import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { registerSchema } from "@/lib/validations";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { mergeGuestCartIntoUser } from "@/lib/cart";

type LoginState = { error?: string };

export async function login(
  prevState: unknown,
  formData: FormData,
): Promise<LoginState | undefined> {
  // normalizza l'email come in authorize, per ritrovare l'utente dopo il login
  const email = ((formData.get("email") as string) ?? "").trim().toLowerCase();

  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });
  } catch (error) {
    // su credenziali errate signIn lancia un AuthError â†’ mostriamo il messaggio
    if (error instanceof AuthError) {
      return { error: "Email o password non corretti" };
    }
    throw error;
  }

  // login riuscito: fonde l'eventuale carrello ospite in quello dell'utente
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (user) {
    await mergeGuestCartIntoUser(user.id);
    const store = await cookies();
    store.delete("guest_cart");
  }

  redirect("/");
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

  // se la validazione fallisce â†’ ritorna gli errori e fermati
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
    // P2002 = violazione di un campo @unique (qui: email giÃ  registrata)
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        errors: { email: ["Questa email Ã¨ giÃ  registrata"] },
      };
    }
    throw error;
  }

  redirect("/login");
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}

