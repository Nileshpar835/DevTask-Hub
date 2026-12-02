import axios, { type AxiosRequestConfig } from "axios";

function getApiBase(): string {
    if (import.meta.env.VITE_API_BASE_URL) return import.meta.env.VITE_API_BASE_URL;
    if (typeof window === "undefined") return "http://localhost:5109/api";
    const protocol = window.location.protocol;
    const host = window.location.hostname;
    if (protocol === "https:" && host.includes("devtaskhub.local")) {
        return "https://api.devtaskhub.local/api";
    }
    if (protocol === "https:") {
        return `https://${host}:5109/api`;
    }
    return `http://${host}:5109/api`;
}
const API_BASE = getApiBase();

export interface AuthUser {
    id: number;
    email: string;
    fullName: string;
    role: "Admin" | "ProjectManager" | "Developer";
    avatarUrl?: string | null;
    gitHubUsername?: string | null;
}

export interface AuthResponse {
    accessToken: string;
    accessTokenExpiresAtUtc: string;
    user: AuthUser;
}
let accessToken: string | null = typeof window !== "undefined" ? localStorage.getItem("devtaskhub_token") : null;

export function setAccessToken(token: string | null): void {
    accessToken = token;
    if (typeof window !== "undefined") {
        if (token) {
            localStorage.setItem("devtaskhub_token", token);
        } else {
            localStorage.removeItem("devtaskhub_token");
        }
    }
}

export const api = axios.create({
    baseURL: API_BASE,
    withCredentials: true,
});

api.interceptors.request.use((config) => {
    if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
});

type RetriableConfig = AxiosRequestConfig & { _retry?: boolean };

let refreshing: Promise<string | null> | null = null;

function refreshAccessToken(): Promise<string | null> {
    refreshing ??= (async () => {
        try {
            const { data } = await api.post<AuthResponse>("/auth/refresh");
            setAccessToken(data.accessToken);
            return data.accessToken;
        } catch {
            setAccessToken(null);
            return null;
        } finally {
            refreshing = null;
        }
    })();
    return refreshing;
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config as RetriableConfig | undefined;
        const url: string = original?.url ?? "";
        const isAuthUrl =
            url.includes("/auth/login") ||
            url.includes("/auth/register") ||
            url.includes("/auth/refresh") ||
            url.includes("/auth/logout");

        if (error.response?.status == 401 && original && !original._retry && !isAuthUrl) {
            original._retry = true;
            const token = await refreshAccessToken();
            if (token) return api(original);
        }
        return Promise.reject(error);
    }
);
