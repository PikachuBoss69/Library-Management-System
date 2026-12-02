import { useRef } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

interface PortalLink { name: string; path: string }

export default function PortalLayout({ links }: { links: PortalLink[] }) {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const menu = useRef<HTMLDetailsElement>(null);
    return <div className="library-site">
        <header className="site-mast">
            <div className="site-wrap mast-inner">
                <Link to="/" className="site-wordmark"><img src="/favicon.svg" alt="" />BTKIT Central Library</Link>
                <nav aria-label="Library navigation">
                    <NavLink to="/books">Catalogue</NavLink>
                    {user ? <details ref={menu} key={location.pathname} className="site-menu">
                        <summary>{user.role === "student" ? "My account" : "Staff desk"}</summary>
                        <div>{links.map(link => <Link key={link.path} to={link.path} onClick={() => menu.current?.removeAttribute("open")}>{link.name}</Link>)}
                        <button onClick={async () => { try { await signOut(); } finally { navigate("/"); } }}>Sign out</button></div>
                    </details> : <Link to="/login">Sign in</Link>}
                </nav>
            </div>
        </header>
        <main className="site-wrap site-main portal-content"><Outlet /></main>
        <footer className="site-wrap site-footer"><Link to="/">BTKIT Central Library</Link><Link to="/books">Library catalogue</Link></footer>
    </div>;
}
