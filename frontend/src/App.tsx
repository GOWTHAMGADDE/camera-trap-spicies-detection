import { useEffect, useRef, useState } from "react";
import {
  Aperture,
  LayoutDashboard,
  ScanLine,
  Layers,
  Archive as ArchiveIcon,
  Fingerprint,
  ChartNoAxesColumn,
  BookOpen,
  Command,
  Menu,
} from "lucide-react";
import { Overview } from "./pages/Overview";
import { Workbench } from "./pages/Workbench";
import { Archive, Catalog, Methodology } from "./pages/Archive";
import { Modal } from "./ui";

const routes = [
  { id: "dashboard", name: "Field overview", icon: LayoutDashboard },
  { id: "detect", name: "Frame analysis", icon: ScanLine },
  { id: "batch", name: "Batch analysis", icon: Layers },
  { id: "history", name: "Observation archive", icon: ArchiveIcon },
  { id: "species", name: "Species index", icon: Fingerprint },
  { id: "reports", name: "Field analytics", icon: ChartNoAxesColumn },
  { id: "about", name: "Methodology", icon: BookOpen },
] as const;
function route() {
  return (
    routes.find((item) => item.id === window.location.hash.slice(1)) ??
    routes[0]
  );
}
export default function App() {
  const [page, setPage] = useState(route);
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState("");
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const navigate = () => {
      setPage(route());
      setMenu(false);
      setPalette(false);
      window.scrollTo(0, 0);
      main.current?.focus();
    };
    const keydown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuery("");
        setPalette((value) => !value);
      }
    };
    window.addEventListener("hashchange", navigate);
    window.addEventListener("keydown", keydown);
    return () => {
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("keydown", keydown);
    };
  }, []);
  useEffect(() => {
    document.title = page.name + " · Fieldmark";
  }, [page]);
  const matches = routes.filter((r) =>
    r.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function openPalette() {
    setQuery("");
    setPalette(true);
  }
  return (
    <div className="shell">
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to workspace
      </a>
      <aside className="rail">
        <a className="brand" href="#dashboard">
          <Aperture />
          <span>
            Fieldmark<small>Camera trap lab</small>
          </span>
        </a>
        <button
          className="mobile-menu icon-btn"
          aria-expanded={menu}
          aria-controls="navigation"
          aria-label="Toggle navigation"
          onClick={() => setMenu(!menu)}
        >
          <Menu />
        </button>
        <nav
          id="navigation"
          aria-label="Workspace"
          className={menu ? "open" : ""}
        >
          {routes.map(({ id, name, icon: Icon }) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={page.id === id ? "page" : undefined}
              className="nav-link"
              onClick={() => setMenu(false)}
            >
              <Icon />
              {name}
            </a>
          ))}
        </nav>
        <div className="rail-foot">
          <button className="jump" onClick={openPalette}>
            <Command />
            Jump to… <kbd>Ctrl K</kbd>
          </button>
        </div>
      </aside>
      <main id="content" tabIndex={-1} ref={main} className="stage">
        <div className="topline">
          <span className="mono">Field station / {page.name}</span>
          <button
            className="icon-btn"
            onClick={openPalette}
            aria-label="Search workspace commands"
          >
            <Command />
          </button>
        </div>
        {page.id === "dashboard" && <Overview />}
        {page.id === "reports" && <Overview reports />}
        {(page.id === "detect" || page.id === "batch") && (
          <Workbench key={page.id} batch={page.id === "batch"} />
        )}
        {page.id === "history" && <Archive />}
        {page.id === "species" && <Catalog />}
        {page.id === "about" && <Methodology />}
      </main>
      {palette && (
        <Modal title="Jump to workspace" close={() => setPalette(false)}>
          <input
            autoFocus
            type="search"
            aria-label="Filter commands"
            placeholder="Find a workspace…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && matches[0]) {
                window.location.hash = matches[0].id;
                setPalette(false);
              }
            }}
          />
          {matches.map(({ id, name, icon: Icon }) => (
            <a
              className="command"
              key={id}
              href={"#" + id}
              onClick={() => setPalette(false)}
            >
              <Icon />
              {name}
            </a>
          ))}
          {!matches.length && <p className="empty">No matching workspace.</p>}
        </Modal>
      )}
    </div>
  );
}
