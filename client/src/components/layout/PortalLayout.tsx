import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

export interface PortalLink {
    name: string;
    path: string;
}

export default function PortalLayout({
    portal,
    links,
}: {
    portal: string;
    links: PortalLink[];
}) {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        await signOut();
        navigate("/login", { replace: true });
    }

    const initial = (user?.userId || portal).slice(0, 2).toUpperCase();

    return (
        <div className="min-h-screen bg-gray-50 lg:flex">
            <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-gray-200 lg:min-h-screen lg:flex lg:flex-col">
                <div className="h-16 px-6 flex items-center border-b border-gray-200">
                    <div>
                        <h1 className="text-lg font-semibold text-gray-900">
                            Central Library
                        </h1>
                        <p className="text-xs text-gray-500">{portal}</p>
                    </div>
                </div>

                <nav className="flex gap-2 overflow-x-auto p-3 lg:block lg:flex-1 lg:p-4 lg:space-y-1">
                    {links.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path.endsWith("dashboard") || item.path.endsWith("books")}
                            className={({ isActive }) =>
                                `shrink-0 lg:flex lg:w-full items-center px-3 py-2.5 rounded-lg text-sm transition ${
                                    isActive
                                        ? "bg-slate-900 text-white"
                                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                }`
                            }
                        >
                            {item.name}
                        </NavLink>
                    ))}
                </nav>

                <div className="hidden lg:block p-4 border-t border-gray-200">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full px-3 py-2.5 rounded-lg text-sm text-left text-gray-600 hover:bg-gray-100"
                    >
                        Log out
                    </button>
                </div>
            </aside>

            <div className="flex-1 min-w-0">
                <header className="h-16 bg-white border-b border-gray-200 px-6 lg:px-8 flex items-center justify-between">
                    <p className="text-sm text-gray-500">{portal}</p>
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-medium">
                            {initial}
                        </div>
                        <div className="hidden sm:block">
                            <p className="text-sm font-medium text-gray-900">
                                {user?.userId}
                            </p>
                            <p className="text-xs text-gray-500 capitalize">
                                {user?.role}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="lg:hidden text-sm text-gray-600"
                        >
                            Log out
                        </button>
                    </div>
                </header>

                <main className="p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
