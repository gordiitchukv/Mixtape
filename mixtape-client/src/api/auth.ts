import { api } from "./http";

export interface RegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authApi = {
  async register(data: RegisterPayload) {
    const res = await api.post("/auth/register", data);
    return res.data;
  },

  async login(data: LoginPayload) {
    const res = await api.post("/auth/login", data);

    // зберігаємо токен
    if (res.data?.token) {
      localStorage.setItem("token", res.data.token);
    }

    return res.data;
  },

  async me() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const res = await api.get("/auth/me");
  return res.data; // ← повертаємо { user }
},
  
  async update(data: { first_name?: string; last_name?: string }) {
  const res = await api.patch("/auth/update", data);
  return res.data;
}

};
