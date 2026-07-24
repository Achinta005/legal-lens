import apiClient from "@/lib/api-client";
import type { User } from "@/types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export async function login(payload: LoginPayload) {
  const { data } = await apiClient.post<{ accessToken: string; user: User }>(
    "/legallens/auth/login",
    payload
  );
  return data;
}

export async function register(payload: RegisterPayload) {
  const { data } = await apiClient.post<{ accessToken: string; user: User }>(
    "/legallens/auth/register",
    payload
  );
  return data;
}

export async function getMe() {
  const res = await apiClient.get<any>("/legallens/auth/me");
  return res.data?.data?.user || res.data?.user || res.data;
}


export async function refreshToken() {
  const { data } = await apiClient.post<{ accessToken: string }>("/legallens/auth/refresh");
  return data;
}

export async function logout() {
  await apiClient.post("/legallens/auth/logout");
}

export function oauthUrl(provider: "google" | "github") {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || "https://server.achinta.me/api";
  return `${base}/legallens/auth/${provider}`;
}
