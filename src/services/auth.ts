import api from "./api";
import type { User } from "../types";
type Env<T> = { success: boolean; data: T };
export async function login(email: string, password: string) {
  const { data } = await api.post<Env<{ user: User }>>("/auth/login", {
    email,
    password,
  });
  return data.data.user;
}
export async function logout() {
  await api.post("/auth/logout");
}
export async function getMe() {
  const { data } = await api.get<Env<{ user: User }>>("/auth/me");
  return data.data.user;
}
export async function getUsers() {
  const { data } = await api.get<Env<User[]>>("/users/");
  return data.data;
}
export async function createMember(payload: {
  name: string;
  email: string;
  password: string;
}) {
  const { data } = await api.post<Env<{ user: User }>>("/users/", payload);
  return data.data.user;
}
export async function updateUser(
  id: string,
  payload: { isActive?: boolean; role?: "Admin" | "Member" },
) {
  const { data } = await api.patch<Env<User>>(`/users/${id}`, payload);
  return data.data;
}
