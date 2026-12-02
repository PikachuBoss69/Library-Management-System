import { api } from "./axios";

export interface Fine {
    _id: string;
    borrowId: string;
    userId: string;
    amount: number;
    reason: string;
    status: "pending" | "settled" | "waived";
    paidDate?: string;
    paymentMethod?: "cash" | "upi";
    remarks?: string;
    createdAt?: string;
}

export async function getFineByBorrow(borrowId: string): Promise<{
    success: boolean;
    data: Fine;
}> {
    const response = await api.get(`/fine/borrow/${borrowId}`);
    return response.data;
}

export async function getPendingFines(query: {
    page: number;
    limit: number;
}): Promise<{ success: boolean; data: Fine[] }> {
    const response = await api.get("/fine/pending", { params: query });
    return response.data;
}

export async function getFineHistory(query: {
    page: number;
    limit: number;
    status?: Fine["status"];
}): Promise<{ success: boolean; data: Fine[] }> {
    const response = await api.get("/fine/history", { params: query });
    return response.data;
}

export async function payFineByCash(
    fineId: string,
    remarks?: string
): Promise<{ success: boolean; message: string; data: Fine }> {
    const response = await api.patch(`/fine/pay/cash/${fineId}`, {
        ...(remarks ? { remarks } : {}),
    });
    return response.data;
}

export async function waiveFine(
    fineId: string,
    remarks: string
): Promise<{ success: boolean; message: string; data: Fine }> {
    const response = await api.patch(`/fine/${fineId}/waive`, { remarks });
    return response.data;
}
