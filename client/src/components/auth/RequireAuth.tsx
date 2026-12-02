import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { homePath, type Role } from "../../auth/session";

export function RequireAuth({
    roles,
    allowFirstLogin = false,
}: {
    roles?: Role[];
    allowFirstLogin?: boolean;
}) {
    const { user } = useAuth();
    const location = useLocation();

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (user.isFirstLogin && !allowFirstLogin) {
        return <Navigate to="/account/password" replace />;
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to={homePath(user.role)} replace />;
    }

    return <Outlet />;
}

export function GuestOnly() {
    const { user } = useAuth();

    if (user?.isFirstLogin) {
        return <Navigate to="/account/password" replace />;
    }

    if (user) {
        return <Navigate to={homePath(user.role)} replace />;
    }

    return <Outlet />;
}
