import api from "./api";

export const login = async (email: string, password: string) => {
  const response = await api.post("/auth/login", { email, password });
  const { token } = response.data;
  localStorage.setItem("token", token);
  return token;
};

export const getUserProfile = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};
