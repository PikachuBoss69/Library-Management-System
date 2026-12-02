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
        <div className="min-h-screen bg-[#F8F5EE] lg:flex">
            <aside className="lg:w-64 bg-[#112925] text-[#FAF6EE] lg:min-h-screen lg:flex lg:flex-col border-b lg:border-b-0 lg:border-r border-[#1F403A]">
                <div className="h-16 px-6 flex items-center gap-3 border-b border-white/10">
                    <div className="w-8 h-8 rounded-lg bg-[#C26D2D] text-white flex items-center justify-center font-display font-bold text-base shadow-sm">
                        B
                    </div>
                    <div>
                        <h1 className="font-display text-base font-semibold tracking-tight text-[#FAF6EE]">
                            Central Library
                        </h1>
                        <p className="text-[11px] uppercase tracking-wider text-[#9BB5AF]">
                            {portal}
                        </p>
                    </div>
                </div>

                <nav className="flex gap-1.5 overflow-x-auto p-3 lg:block lg:flex-1 lg:p-4 lg:space-y-1">
                    {links.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path.endsWith("dashboard") || item.path.endsWith("books")}
                            className={({ isActive }) =>
                                `shrink-0 lg:flex lg:w-full items-center px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                                    isActive
                                        ? "bg-[#C26D2D] text-white shadow-sm"
                                        : "text-[#C7D8D4] hover:bg-white/10 hover:text-white"
                                }`
                            }
                        >
                            {item.name}
                        </NavLink>
                    ))}
                </nav>

                <div className="hidden lg:block p-4 border-t border-white/10">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm text-left text-[#C7D8D4] hover:bg-white/10 hover:text-white transition cursor-pointer"
                    >
                        Log out
                    </button>
                </div>
            </aside>

            <div className="flex-1 min-w-0 flex flex-col">
                <header className="h-16 bg-white/80 backdrop-blur-md border-b border-[#E7E1D5] px-6 lg:px-8 flex items-center justify-between sticky top-0 z-20">
                    <div className="flex items-center gap-2">
                        <span className="inline-block h-2 w-2 rounded-full bg-[#C26D2D]" />
                        <p className="text-sm font-medium text-[#5B5449]">{portal}</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#112925] text-[#FAF6EE] flex items-center justify-center text-xs font-semibold tracking-wider ring-2 ring-[#E7E1D5]">
                            {initial}
                        </div>
                        <div className="hidden sm:block">
                            <p className="text-sm font-semibold text-[#1A1917] leading-tight">
                                {user?.userId}
                            </p>
                            <p className="text-xs text-[#787064] capitalize">
                                {user?.role}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="lg:hidden px-3 py-1.5 rounded-lg border border-[#E2DACB] text-xs font-medium text-[#4A443B] hover:bg-[#F3EFE6]"
                        >
                            Log out
                        </button>
                    </div>
                </header>

                <main className="p-6 lg:p-8 flex-1">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
