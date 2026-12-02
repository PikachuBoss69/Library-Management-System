import { api } from "./axios";
import type { Role } from "../auth/session";

export interface AuthUser {
    _id: string;
    userId: string;
    role: Role;
    rollNumber?: string;
    employeId?: string;
    isFirstLogin?: boolean;
}

interface StatusResponse {
    status: string;
    message: string;
}

export interface LoginResponse extends StatusResponse {
    user: AuthUser;
}

export interface RegisterResponse extends StatusResponse {
    emailOtp?: string;
    phoneOtp?: string;
}

export interface VerifyResponse extends StatusResponse {
    user: AuthUser;
    temporaryPassword: string;
}

export async function login(
    userId: string,
    password: string
): Promise<LoginResponse> {
    const response = await api.post("/auth/login", {
        userId,
        password,
    });

    return response.data;
}

export async function register(
    rollNumber: string
): Promise<RegisterResponse> {
    const response = await api.post("/auth/register", {
        rollNumber,
    });

    return response.data;
}

export async function verifyOtp(
    rollNumber: string,
    emailOtp: string,
    phoneOtp: string
): Promise<VerifyResponse> {
    const response = await api.post("/auth/verify", {
        rollNumber,
        emailOtp,
        phoneOtp,
    });

    return response.data;
}

export async function logout(): Promise<StatusResponse> {
    const response = await api.post("/auth/logout");
    return response.data;
}

export async function changePassword(
    newPassword: string,
    retypePassword: string
): Promise<StatusResponse> {
    const response = await api.post("/auth/changePassword", {
        newPassword,
        retypePassword,
    });

    return response.data;
}

export async function registerStaff(
    employeId: string
): Promise<RegisterResponse> {
    const response = await api.post("/auth/registerLib", {
        employeId,
    });

    return response.data;
}

export async function verifyStaff(input: {
    employeId: string;
    role: "librarian" | "admin";
    emailOtp: string;
    phoneOtp: string;
}): Promise<VerifyResponse> {
    const response = await api.post("/auth/verifyLib", input);
    return response.data;
}
