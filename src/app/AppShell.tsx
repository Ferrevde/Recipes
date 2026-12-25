import {
  Bike,
  BookOpen,
  Dumbbell,
  Heart,
  Home,
  Music,
  Plus,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { navigationItems } from "./navigation";

interface SiteLink {
  label: string;
  href: string;
  icon: LucideIcon;
  active?: boolean;
}

const siteLinks: SiteLink[] = [
  { label: "Home", href: "https://ferquilex.be", icon: Home },
  { label: "Fitness", href: "https://fitness.ferquilex.be", icon: Dumbbell },
  { label: "Health", href: "https://health.ferquilex.be", icon: Heart },
  { label: "Chordsheets", href: "https://music.ferquilex.be", icon: Music },
  { label: "Commute", href: "https://commute.ferquilex.be", icon: Bike },
  {
    label: "Recipes",
    href: "https://recipes.ferquilex.be",
    icon: BookOpen,
    active: true,
  },
];

function Brand() {
  return (
    <a className="brand" href="https://ferquilex.be" aria-label="Ferre — home">
      <svg
        className="brand__wave"
        viewBox="0 0 48 20"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M2 12c6-8 10-8 14-2s8 6 14-2 8-6 16 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
      <span>Ferre</span>
    </a>
  );
}

function SiteNavigation() {
  return (
    <nav className="site-nav" aria-label="Site sections">
      {siteLinks.map(({ label, href, icon: Icon, active }) => (
        <a
          key={label}
          className={`site-nav__link${active ? " is-active" : ""}`}
          href={href}
          aria-current={active ? "page" : undefined}
        >
          <Icon aria-hidden="true" size={20} strokeWidth={2} />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}

function Navigation({ variant }: { variant: "sidebar" | "bottom" }) {
  return (
    <nav
      className={`navigation navigation--${variant}`}
      aria-label="Hoofdnavigatie"
    >
      {navigationItems.map(({ label, path, icon: Icon }) => (
        <NavLink
          aria-label={label}
          className={({ isActive }) =>
            `navigation__link${isActive ? " is-active" : ""}`
          }
          end={path === "/"}
          key={path}
          to={path}
        >
          <Icon aria-hidden="true" size={20} strokeWidth={2} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function ProfileLink({ compact = false }: { compact?: boolean }) {
  return (
    <NavLink
      aria-label="Profiel en voorkeuren"
      className={({ isActive }) =>
        compact
          ? `mobile-profile-link${isActive ? " is-active" : ""}`
          : `navigation__link profile-link${isActive ? " is-active" : ""}`
      }
      to="/profile"
    >
      <UserRound aria-hidden="true" size={20} strokeWidth={2} />
      {!compact && <span>Profiel</span>}
    </NavLink>
  );
}

function BottomNavigation() {
  return (
    <nav className="bottomnav" aria-label="Hoofdnavigatie">
      {navigationItems.map(({ label, path, icon: Icon }) => (
        <NavLink
          aria-label={label}
          className={({ isActive }) =>
            `bottomnav__link${isActive ? " is-active" : ""}`
          }
          end={path === "/"}
          key={path}
          to={path}
        >
          <Icon aria-hidden="true" size={20} strokeWidth={2} />
          <span>{label}</span>
        </NavLink>
      ))}
      <NavLink
        aria-label="Profiel en voorkeuren"
        className={({ isActive }) =>
          `bottomnav__link${isActive ? " is-active" : ""}`
        }
        to="/profile"
      >
        <UserRound aria-hidden="true" size={20} strokeWidth={2} />
        <span>Profiel</span>
      </NavLink>
    </nav>
  );
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const hideAddButton =
    location.pathname === "/profile" ||
    location.pathname === "/saved" ||
    location.pathname === "/weekmenu" ||
    location.pathname.startsWith("/admin");

  return (
    <div className="app-shell">
      <header className="topbar">
        <Brand />
        <SiteNavigation />
      </header>

      <aside className="sidebar">
        <Navigation variant="sidebar" />
        <ProfileLink />
      </aside>

      <div className="app-shell__content">
        <main className="page-container">
          <Outlet />
        </main>
      </div>

      {!hideAddButton && (
        <button
          className="add-button"
          type="button"
          aria-label="Recept toevoegen"
          title="Recept toevoegen"
          onClick={() => navigate("/admin/recipes/new")}
        >
          <Plus aria-hidden="true" size={22} />
          <span>Toevoegen</span>
        </button>
      )}

      <BottomNavigation />
    </div>
  );
}
