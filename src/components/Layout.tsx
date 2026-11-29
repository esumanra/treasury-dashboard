import { useEffect } from "react";
import { Link, Outlet } from "@tanstack/react-router";
import { useThemeStore } from "@/store/themeStore";
import styles from "./Layout.module.css";

export function Layout() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  // Sync the theme to <html data-theme="..."> so the CSS variables switch.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.brand}>Treasury Dashboard</span>
        <nav className={styles.nav} aria-label="Primary">
          <Link
            to="/"
            className={styles.link}
            activeProps={{ className: styles.active }}
            activeOptions={{ exact: true }}
          >
            Wire Transfers
          </Link>
          <Link to="/accounts" className={styles.link} activeProps={{ className: styles.active }}>
            Bank Accounts
          </Link>
        </nav>
        <button type="button" className={styles.themeButton} onClick={toggleTheme}>
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
