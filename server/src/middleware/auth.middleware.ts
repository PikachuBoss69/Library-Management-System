import { userModel } from "../models/users.model";
import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

interface JwtPayload {
    userId: string;
}

export async function authMiddleware(
    req: Request,
    _res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

        if (!token) {
            throw new AppError("Unauthorized access, token is missing", 401);
        }

        const secretKey = process.env.JWT_SECRET_KEY;
        if (!secretKey) {
            throw new AppError("JWT secret key is not defined", 500);
        }

        let decoded: JwtPayload;
        try {
            decoded = jwt.verify(token, secretKey) as JwtPayload;
        } catch {
            throw new AppError("Unauthorized access, invalid or expired token", 401);
        }

        const user = await userModel.findById(decoded.userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        req.user = user;

        return next();
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError("Internal Server Error", 500);
    }
}

export function requireMember(req: Request, res: Response, next: NextFunction) {
    res.set("Cache-Control", "private, no-store");
    if (!req.user || req.user.isFirstLogin) {
        return next(new AppError("Complete your account setup to access member services.", 403));
    }
    next();
}
