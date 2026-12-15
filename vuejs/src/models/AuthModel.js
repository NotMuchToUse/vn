import { ref } from "vue";
import { httpClient } from "@/lib/httpClient.js";

const TOKEN_KEY = "accessToken";
const USER_KEY = "currentUser";
const storedUser = localStorage.getItem(USER_KEY);
const currentUser = ref(storedUser ? JSON.parse(storedUser) : null);
const accessToken = ref(localStorage.getItem(TOKEN_KEY));

function saveSession(session) {
  if (!session?.accessToken || !session.user) {
    throw new Error("Phản hồi đăng nhập không hợp lệ.");
  }

  const { password, ...user } = session.user;
  accessToken.value = session.accessToken;
  currentUser.value = user;
  localStorage.setItem(TOKEN_KEY, session.accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function login(credentials) {
  const session = await httpClient.post("login", credentials);
  return saveSession(session);
}

export async function register({ email, password, name }) {
  const session = await httpClient.post("register", {
    email,
    password,
    name,
    role: "user",
  });
  return saveSession(session);
}

export async function updateCurrentUserProfile(updates) {
  if (!currentUser.value?.id) {
    throw new Error("Bạn chưa đăng nhập.");
  }
  const updated = await httpClient.patch(
    `users/${encodeURIComponent(currentUser.value.id)}`,
    updates,
  );
  const { password, ...safeUser } = updated;
  currentUser.value = { ...currentUser.value, ...safeUser };
  localStorage.setItem(USER_KEY, JSON.stringify(currentUser.value));
  return currentUser.value;
}

export function logout() {
  accessToken.value = null;
  currentUser.value = null;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getAccessToken() {
  return accessToken;
}

export function getCurrentUser() {
  return currentUser;
}

export function isAuthenticated() {
  return Boolean(accessToken.value && currentUser.value);
}

export function isAdmin() {
  return currentUser.value?.role === "admin";
}
