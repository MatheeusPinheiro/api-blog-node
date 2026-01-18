import { RequestHandler } from "express-serve-static-core";
import z, { email } from "zod";
import { createUser, verifyUser } from "../services/user";
import { createToken } from "../services/auth";
import { ExtendedRequest } from "../types/extended-request";

export const signup: RequestHandler = async (req, res) => {
  const schema = z.object({
    name: z.string(),
    email: z.email(),
    password: z.string(),
  });

  const data = schema.safeParse(req.body);

  if (!data.success) {
    const errors = z.treeifyError(data.error);
    res.status(400).json({ errors });
    return;
  }

  const newUser = await createUser(data.data);

  if (!newUser) {
    res.json({ erro: "Erro ao criar usuário." });
    return;
  }

  const token = createToken(newUser);

  res.status(201).json({
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    },
    token,
  });
};

export const signin: RequestHandler = async (req, res) => {
  const schema = z.object({
    email: z.email("E-mail inválido"),
    password: z.string().min(4, "Senha deve ter no mínimo 4 caracteres"),
  });

  const data = schema.safeParse(req.body);
  if (!data.success) {
    const errors = z.treeifyError(data.error);
    res.status(400).json({ errors });
    return;
  }

  const user = await verifyUser(data.data);

  if (!user) {
    res.json({ error: "Acesso negado" });
    return;
  }

  const token = createToken(user);

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    token,
  });
};


export const validate: RequestHandler = async (req, res) => {
  const user = (req as ExtendedRequest).user;
  res.json({ user });
};