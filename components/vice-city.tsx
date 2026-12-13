"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  FileCode2,
  FlaskConical,
  Gamepad2,
  Github,
  Heart,
  Info,
  Layers3,
  Link2,
  LockKeyhole,
  Magnet,
  Menu,
  Monitor,
  MonitorDown,
  Moon,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { Brand } from "./brand";
import { HashChecker } from "./hash-checker";
import { copyText } from "@/lib/clipboard";
import {
  faqs,
  qbittorrentMirrorUrl,
  qbittorrentUrl,
  repositoryUrl,
  resources,
  rockstarUrl,
  steps,
  vodkaChecksumsUrl,
  vodkaReleaseUrl,
  vodkaSha256,
  vodkaUrl,
} from "@/lib/resources";

const navigation = [
  { href: "#home", label: "Home" },
  { href: "#downloads", label: "Downloads" },
  { href: "#installation", label: "Installation guide" },
  { href: "#security", label: "Security" },
  { href: "#faq", label: "FAQ" },
];
const filters = [
  { label: "All resources", icon: Layers3 },
  { label: "Software", icon: Monitor },
  { label: "Game files", icon: Gamepad2 },
  { label: "Executables", icon: FileCode2 },
];
const stepIcons = [Download, Monitor, Magnet, FileCheck2, ShieldCheck];

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function ExternalAnchor({
  href,
  children,
  className = "",
  ...props
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      {...props}
    >
      {children}
    </a>
  );
}

export default function ViceCity() {
  const [theme, setTheme] = useState("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("#home");
  const [filter, setFilter] = useState("All resources");
  const [query, setQuery] = useState("");
  const [openCards, setOpenCards] = useState<string[]>([]);
  const [openSteps, setOpenSteps] = useState<string[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [toast, setToast] = useState("");
  const [showTop, setShowTop] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null,
  );
  const [installOpen, setInstallOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3500);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("vice-theme");
      if (saved === "light" || saved === "dark") {
        setTheme(saved);
        document.documentElement.dataset.theme = saved;
      }
    } catch {
      // Storage may be disabled; theme switching still works for this session.
    }
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production")
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    const onScroll = () => setShowTop(window.scrollY > 650);
    window.addEventListener("scroll", onScroll, { passive: true });
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 },
    );
    navigation.forEach(({ href }) => {
      const section = document.querySelector(href);
      if (section) observer.observe(section);
    });
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        event.key === "/" &&
        !["INPUT", "TEXTAREA"].includes(target.tagName) &&
        !target.isContentEditable
      ) {
        event.preventDefault();
        document
          .getElementById("downloads")
          ?.scrollIntoView({ behavior: "smooth" });
        searchRef.current?.focus({ preventScroll: true });
      }
      if (event.key === "Escape") {
        setMenuOpen(false);
        setInstallOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      observer.disconnect();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!installOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = document.querySelector<HTMLElement>(".install-modal");
    const focusable = dialog?.querySelectorAll<HTMLElement>(
      'button, a[href], input, [tabindex="0"]',
    );
    focusable?.[0]?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      previous?.focus();
    };
  }, [installOpen]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("vice-theme", next);
    } catch {
      // Keep the current session theme when storage is unavailable.
    }
  }
  function toggleCard(id: string) {
    setOpenCards((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }
  function toggleStep(id: string) {
    setOpenSteps((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }
  async function copyLink(url: string, label = "Download link") {
    try {
      await copyText(url);
      notify(`${label} copied to clipboard`);
    } catch {
      notify("Clipboard unavailable. Please copy the link from the source.");
    }
  }
  async function install() {
    if (installPrompt) {
      try {
        await installPrompt.prompt();
        const result = await installPrompt.userChoice;
        if (result.outcome === "accepted")
          notify("Installation request accepted");
        setInstallPrompt(null);
      } catch {
        setInstallPrompt(null);
        setInstallOpen(true);
      }
    } else setInstallOpen(true);
  }

  const visible = resources.filter(
    (resource) =>
      (filter === "All resources" || resource.category === filter) &&
      `${resource.name} ${resource.keywords}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const topResources = visible.filter(
    (resource) => resource.id !== "executables",
  );
  const showExecutables = visible.some(
    (resource) => resource.id === "executables",
  );

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={active === item.href ? "active" : ""}
                onClick={() => setActive(item.href)}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <ExternalAnchor href={repositoryUrl} className="github-link">
              <Github size={17} />
              <span>GitHub</span>
              <ArrowUpRight size={13} />
            </ExternalAnchor>
            <span className="header-divider" />
            <button
              className="icon-button theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              className="icon-button menu-toggle"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? "mobile-nav" : undefined}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="mobile-nav"
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={active === item.href ? "active" : ""}
                onClick={() => {
                  setActive(item.href);
                  setMenuOpen(false);
                }}
              >
                {item.label}
                <ChevronRight size={17} />
              </a>
            ))}
            <ExternalAnchor href={repositoryUrl}>
              <Github size={18} /> View on GitHub <ArrowUpRight size={16} />
            </ExternalAnchor>
          </nav>
        )}
      </header>

      <main id="main">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <img
            className="hero-image"
            src="/images/vice-city-hero.webp"
            alt="Original Vice City-inspired artwork: neon pink sports car and palm-lined Miami boulevard at sunset"
            width="1376"
            height="768"
            fetchPriority="high"
          />
          <div className="hero-overlay" />
          <div className="hero-grain" />
          <div className="container hero-inner">
            <div className="hero-content">
              <div className="hero-eyebrow">
                <span className="status-dot" /> THE UNOFFICIAL GTA VI RESOURCE
                HUB
              </div>
              <h1 id="hero-title">
                WELCOME TO
                <br />
                <span>VICE CITY.</span>
              </h1>
              <p className="hero-description">
                The essentials for your next chapter. Discover tools,
                <br className="desktop-break" /> step-by-step guides, and a
                safer way to get started.
              </p>
              <div className="hero-buttons">
                <a href="#downloads" className="button button-primary">
                  <Download size={18} /> Explore downloads{" "}
                  <ArrowRight size={18} />
                </a>
                <a href="#installation" className="button button-glass">
                  <BookOpen size={18} /> Installation guide
                </a>
              </div>
              <div className="hero-note">
                <ShieldCheck size={16} />
                <span>Clear sources. No false promises.</span>
              </div>
            </div>
            <div className="hero-location">
              <div className="location-line" />
              <span>LEONIDA, USA</span>
              <strong>WHERE THE SUN NEVER SETS.</strong>
              <span className="location-coordinate">
                25.7617° N &nbsp; 80.1918° W
              </span>
            </div>
            <a
              href="#downloads"
              className="scroll-cue"
              aria-label="Scroll to downloads"
            >
              <span>SCROLL TO EXPLORE</span>
              <ArrowDown size={16} />
            </a>
            <div className="hero-index">
              <span>01</span>
              <i />
              LEONIDA
            </div>
          </div>
        </section>

        <div className="trust-strip">
          <div className="container trust-inner">
            <div>
              <ShieldCheck />
              <span>Security-first downloads</span>
            </div>
            <div>
              <Link2 />
              <span>Transparent source links</span>
            </div>
            <div>
              <Monitor />
              <span>Windows-ready tools</span>
            </div>
            <div>
              <BookOpen />
              <span>Step-by-step guidance</span>
            </div>
          </div>
        </div>

        <section id="downloads" className="section downloads-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">
                  <span />
                  01 / THE DOWNLOAD CENTRE
                </p>
                <h2>
                  ALL THE RIGHT TOOLS<span>.</span>
                </h2>
                <p className="section-description">
                  Your essentials, in one place. Pick your resource and get
                  started.
                </p>
              </div>
              <div className="search-box">
                <Search size={18} />
                <input
                  ref={searchRef}
                  type="search"
                  placeholder="Search resources..."
                  aria-label="Search download library"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query ? (
                  <button
                    className="icon-button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                ) : (
                  <kbd>/</kbd>
                )}
              </div>
            </div>
            <div className="filter-row">
              <div
                className="filter-tabs"
                role="group"
                aria-label="Filter resources"
              >
                {filters.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    className={
                      filter === label ? "filter-tab active" : "filter-tab"
                    }
                    aria-pressed={filter === label}
                    onClick={() => setFilter(label)}
                  >
                    <Icon size={15} />
                    {label}
                  </button>
                ))}
              </div>
              <span className="resource-count">
                <span />
                {visible.length}{" "}
                {visible.length === 1 ? "resource" : "resources"} available to
                explore
              </span>
            </div>
            <div
              className={`resource-grid ${topResources.length === 1 ? "single-result" : ""}`}
            >
              {topResources.some((resource) => resource.id === "vodka") && (
                <article className="resource-card vodka-card">
                  <div className="card-art vodka-art">
                    <div className="art-grid" />
                    <span className="card-number">01 / LAUNCHER</span>
                    <span className="badge badge-warning">
                      <span />
                      THIRD-PARTY
                    </span>
                    <span className="art-word">VODKA</span>
                    <div className="resource-icon vodka-icon">
                      <FlaskConical size={53} strokeWidth={1.5} />
                    </div>
                    <div className="art-orbit orbit-one" />
                    <div className="art-orbit orbit-two" />
                  </div>
                  <div className="card-body">
                    <div className="card-title-row">
                      <h3>VODKA Launcher</h3>
                      <span className="version">v0.7.0</span>
                    </div>
                    <p className="card-description">
                      A third-party Windows launcher. Get the release directly
                      from GitHub and verify it before installation.
                    </p>
                    <div className="card-meta">
                      <span>
                        <Monitor size={14} />
                        Windows executable
                      </span>
                      <span>
                        <Github size={14} />
                        GitHub Releases
                      </span>
                    </div>
                    <div className="card-status warning">
                      <ShieldAlert size={15} />
                      Not independently verified
                    </div>
                    <div className="card-actions">
                      <ExternalAnchor
                        href={vodkaUrl}
                        className="button button-primary"
                      >
                        <Download size={17} />
                        Download for Windows
                        <ArrowUpRight size={16} />
                      </ExternalAnchor>
                      <button
                        className="copy-button"
                        onClick={() => copyLink(vodkaUrl)}
                        aria-label="Copy VODKA download link"
                        title="Copy download link"
                      >
                        <Copy size={18} />
                      </button>
                    </div>
                    <button
                      className="card-disclosure"
                      aria-expanded={openCards.includes("vodka")}
                      aria-controls={
                        openCards.includes("vodka")
                          ? "vodka-details"
                          : undefined
                      }
                      onClick={() => toggleCard("vodka")}
                    >
                      <BookOpen size={15} />
                      Installation & security
                      <ChevronDown
                        size={16}
                        className={openCards.includes("vodka") ? "rotated" : ""}
                      />
                    </button>
                    {openCards.includes("vodka") && (
                      <div id="vodka-details" className="card-details">
                        <ol>
                          <li>
                            Download <code>VODKA-Setup.exe</code> from the
                            GitHub release.
                          </li>
                          <li>
                            Compare its SHA-256 with the release’s checksum
                            file.
                          </li>
                          <li>
                            Scan it with your security tool and inspect its
                            signature.
                          </li>
                          <li>
                            Run the installer only if you trust the source. Keep
                            security protections enabled.
                          </li>
                        </ol>
                        <ExternalAnchor href={vodkaChecksumsUrl}>
                          View release checksums <ArrowUpRight size={13} />
                        </ExternalAnchor>
                        <p>
                          GitHub release metadata was checked. The executable
                          has not been independently scanned or verified by this
                          hub. This hub does not claim GTA VI compatibility;
                          review the publisher’s documentation.
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              )}
              {topResources.some(
                (resource) => resource.id === "qbittorrent",
              ) && (
                <article className="resource-card qbittorrent-card">
                  <div className="card-art qbittorrent-art">
                    <div className="art-grid" />
                    <span className="card-number">02 / TORRENT CLIENT</span>
                    <span className="badge badge-blue">
                      <span />
                      OPEN SOURCE
                    </span>
                    <span className="art-word">qBittorrent</span>
                    <div className="resource-icon qbittorrent-icon">
                      <span>
                        q<span>B</span>
                      </span>
                      <ArrowDownToLine size={26} />
                    </div>
                    <div className="art-orbit orbit-one" />
                    <div className="art-orbit orbit-two" />
                  </div>
                  <div className="card-body">
                    <div className="card-title-row">
                      <h3>qBittorrent</h3>
                      <span className="version blue-version">WINDOWS</span>
                    </div>
                    <p className="card-description">
                      An open-source BitTorrent client for downloading and
                      managing torrent files. Simple, lightweight, and free.
                    </p>
                    <div className="card-meta">
                      <span>
                        <Magnet size={14} />
                        BitTorrent client
                      </span>
                      <span>
                        <ExternalLink size={14} />
                        Official website
                      </span>
                    </div>
                    <div className="card-status blue">
                      <Link2 size={15} />
                      Official source preferred
                    </div>
                    <div className="card-actions">
                      <ExternalAnchor
                        href={qbittorrentUrl}
                        className="button button-blue"
                      >
                        <Download size={17} />
                        Get qBittorrent
                        <ArrowUpRight size={16} />
                      </ExternalAnchor>
                      <button
                        className="copy-button"
                        onClick={() => copyLink(qbittorrentUrl)}
                        aria-label="Copy qBittorrent official website link"
                        title="Copy official website link"
                      >
                        <Copy size={18} />
                      </button>
                    </div>
                    <button
                      className="card-disclosure"
                      aria-expanded={openCards.includes("qbittorrent")}
                      aria-controls={
                        openCards.includes("qbittorrent")
                          ? "qbittorrent-details"
                          : undefined
                      }
                      onClick={() => toggleCard("qbittorrent")}
                    >
                      <BookOpen size={15} />
                      Installation & instructions
                      <ChevronDown
                        size={16}
                        className={
                          openCards.includes("qbittorrent") ? "rotated" : ""
                        }
                      />
                    </button>
                    {openCards.includes("qbittorrent") && (
                      <div id="qbittorrent-details" className="card-details">
                        <ol>
                          <li>
                            Visit the official qBittorrent website and choose
                            the Windows installer.
                          </li>
                          <li>
                            Check any published checksums and the installer’s
                            signature.
                          </li>
                          <li>Run the installer and follow its prompts.</li>
                          <li>
                            Open authorised .torrent files or magnet links in
                            qBittorrent.
                          </li>
                        </ol>
                        <ExternalAnchor href={qbittorrentMirrorUrl}>
                          SourceForge Windows mirror <ArrowUpRight size={13} />
                        </ExternalAnchor>
                        <p>
                          The official website is the preferred source. Only
                          download content you are authorised to access.
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              )}
              {topResources.some((resource) => resource.id === "game") && (
                <article className="resource-card game-card">
                  <div className="card-art game-art">
                    <img
                      src="/images/vice-city-card.webp"
                      alt="Palm-lined Vice City boulevard at sunset"
                      width="1376"
                      height="768"
                      loading="lazy"
                    />
                    <div className="game-art-overlay" />
                    <span className="card-number">03 / GAME FILES</span>
                    <span className="badge badge-neutral">
                      <LockKeyhole size={10} />
                      NOT AVAILABLE
                    </span>
                    <span className="game-art-title">
                      GTA <span>VI</span>
                    </span>
                  </div>
                  <div className="card-body">
                    <div className="card-title-row">
                      <h3>Game files</h3>
                      <Gamepad2 size={21} className="muted-icon" />
                    </div>
                    <p className="card-description">
                      GTA VI by Rockstar Games. Downloads will only be listed
                      when a verified, authorised source is available.
                    </p>
                    <div className="card-meta">
                      <span>
                        <FileCode2 size={14} />
                        Format: not provided
                      </span>
                      <span>
                        <LockKeyhole size={14} />
                        No authorised source
                      </span>
                    </div>
                    <div className="card-status warning">
                      <Info size={15} />
                      No game files hosted
                    </div>
                    <div className="card-actions">
                      <button className="button button-disabled" disabled>
                        <LockKeyhole size={16} />
                        No download available
                      </button>
                      <ExternalAnchor
                        href={rockstarUrl}
                        className="copy-button"
                        aria-label="Visit official Rockstar Games GTA VI information"
                      >
                        <ArrowUpRight size={19} />
                      </ExternalAnchor>
                    </div>
                    <button
                      className="card-disclosure"
                      aria-expanded={openCards.includes("game")}
                      aria-controls={
                        openCards.includes("game") ? "game-details" : undefined
                      }
                      onClick={() => toggleCard("game")}
                    >
                      <BookOpen size={15} />
                      Game information & ownership
                      <ChevronDown
                        size={16}
                        className={openCards.includes("game") ? "rotated" : ""}
                      />
                    </button>
                    {openCards.includes("game") && (
                      <div id="game-details" className="card-details">
                        <p>
                          GTA VI is a Rockstar Games title. Rockstar’s official
                          page lists PlayStation 5 and Xbox Series X|S. No
                          authorised Windows game download, file format, or size
                          has been supplied or verified for this hub.
                        </p>
                        <p>
                          Torrents and magnet links are transfer methods, not
                          proof of authorisation. Only download game files from
                          a legitimate, authorised source, and respect copyright
                          and ownership.
                        </p>
                        <ExternalAnchor href={rockstarUrl}>
                          Official Rockstar Games information{" "}
                          <ArrowUpRight size={13} />
                        </ExternalAnchor>
                      </div>
                    )}
                  </div>
                </article>
              )}
            </div>
            {visible.length === 0 && (
              <div className="empty-state">
                <Search size={34} />
                <h3>No resources found</h3>
                <p>Try “VODKA”, “torrent”, or “Windows”.</p>
                <button
                  className="button button-secondary"
                  onClick={() => {
                    setQuery("");
                    setFilter("All resources");
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}
            {showExecutables && (
              <article className="executable-panel" id="executables">
                <div className="executable-heading">
                  <div className="executable-icon">
                    <FileCode2 size={27} />
                  </div>
                  <div>
                    <p className="eyebrow">04 / EXECUTABLE FILES</p>
                    <h3>
                      VODKA-Setup.exe{" "}
                      <span className="badge badge-warning">
                        <span />
                        THIRD-PARTY
                      </span>
                    </h3>
                    <p>Windows executable · v0.7.0 · 12.9 MiB</p>
                  </div>
                  <ExternalAnchor
                    href={vodkaReleaseUrl}
                    className="button button-secondary"
                  >
                    <Github size={16} />
                    Review release
                    <ArrowUpRight size={15} />
                  </ExternalAnchor>
                </div>
                <div className="executable-grid">
                  <div>
                    <span>PUBLISHER</span>
                    <strong>
                      skuza-oss <small>(GitHub owner)</small>
                    </strong>
                    <p>Publisher identity not independently verified.</p>
                  </div>
                  <div>
                    <span>DIGITAL SIGNATURE</span>
                    <strong>
                      <ShieldAlert size={15} />
                      Not checked
                    </strong>
                    <p>Inspect in Windows file properties.</p>
                  </div>
                  <div>
                    <span>MALWARE SCAN</span>
                    <strong>
                      <ShieldAlert size={15} />
                      Not performed
                    </strong>
                    <p>Scan with a trusted security tool.</p>
                  </div>
                  <div>
                    <span>SHA-256</span>
                    <strong>GitHub-reported digest</strong>
                    <p>Not independently verified by this hub.</p>
                  </div>
                </div>
                <div className="checksum-row">
                  <code>{vodkaSha256}</code>
                  <button
                    className="icon-button"
                    onClick={() => copyLink(vodkaSha256, "SHA-256 checksum")}
                    aria-label="Copy VODKA SHA-256 checksum"
                  >
                    <Copy size={17} />
                  </button>
                  <ExternalAnchor href={vodkaChecksumsUrl}>
                    Checksum source <ArrowUpRight size={14} />
                  </ExternalAnchor>
                </div>
                <div className="executable-warning">
                  <ShieldAlert size={17} />
                  <p>
                    Third-party executables should be scanned and verified
                    before installation. A checksum does not prove safety.
                  </p>
                  <a href="#security">
                    Security guide <ArrowRight size={15} />
                  </a>
                </div>
              </article>
            )}
          </div>
        </section>

        <section id="installation" className="section installation-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">
                  <span />
                  02 / THE INSTALLATION GUIDE
                </p>
                <h2>
                  GET SET UP<span>.</span> STAY IN CONTROL<span>.</span>
                </h2>
                <p className="section-description">
                  Five simple steps. No skipped security checks.
                </p>
              </div>
              <span className="guide-note">
                <Sparkles size={17} />A little preparation goes a long way.
              </span>
            </div>
            <div className="steps-grid">
              {steps.map((step, index) => {
                const Icon = stepIcons[index];
                const open = openSteps.includes(step.number);
                return (
                  <article
                    className={`step-card ${open ? "open" : ""}`}
                    key={step.number}
                  >
                    <button
                      className="step-button"
                      aria-expanded={open}
                      aria-controls={open ? `step-${step.number}` : undefined}
                      onClick={() => toggleStep(step.number)}
                    >
                      <div className="step-top">
                        <span>{step.number}</span>
                        <Icon size={30} strokeWidth={1.5} />
                      </div>
                      <h3>{step.title}</h3>
                      <p>{step.short}</p>
                      <span className="step-more">
                        {open ? "Less detail" : "Show me how"}
                        <ChevronDown
                          size={15}
                          className={open ? "rotated" : ""}
                        />
                      </span>
                    </button>
                    {open && (
                      <div id={`step-${step.number}`} className="step-detail">
                        <p>{step.detail}</p>
                        {step.number === "04" && (
                          <a href="#hash-checker">
                            Open local checker <ArrowRight size={14} />
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
            <div className="guide-warning">
              <ShieldCheck size={19} />
              <p>
                <strong>Good to know:</strong> Never disable your antivirus to
                make an installer work. If something feels wrong, stop and
                verify.
              </p>
            </div>
          </div>
        </section>

        <section id="security" className="section security-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">
                  <span />
                  03 / SECURITY & VERIFICATION
                </p>
                <h2>
                  TRUST IS EARNED<span>.</span>
                </h2>
                <p className="section-description">
                  No mystery files. No fake safety badges. Here’s exactly what
                  we know.
                </p>
              </div>
              <span className="transparency-label">
                <Shield size={17} />
                TRANSPARENCY BY DESIGN
              </span>
            </div>
            <div className="security-layout">
              <div className="security-dashboard">
                <div className="dashboard-title">
                  <h3>Verification dashboard</h3>
                  <span>
                    <span className="status-dot" /> HONEST STATUS
                  </span>
                </div>
                <div className="status-grid">
                  <div className="status-card">
                    <Github size={21} />
                    <span>VODKA RELEASE</span>
                    <strong>GitHub metadata confirmed</strong>
                    <p>Release and asset exist. Not a security audit.</p>
                  </div>
                  <div className="status-card">
                    <ShieldAlert size={21} />
                    <span>PUBLISHER IDENTITY</span>
                    <strong>Not independently verified</strong>
                    <p>GitHub owner: skuza-oss.</p>
                  </div>
                  <div className="status-card">
                    <FileCheck2 size={21} />
                    <span>DIGITAL SIGNATURE</span>
                    <strong>Not checked</strong>
                    <p>Inspect the downloaded file in Windows.</p>
                  </div>
                  <div className="status-card">
                    <Shield size={21} />
                    <span>MALWARE SCANNING</span>
                    <strong>Not performed by this hub</strong>
                    <p>Use an up-to-date security tool.</p>
                  </div>
                </div>
                <div className="security-source">
                  <Info size={17} />
                  <p>
                    Game downloads remain disabled until an authorised source is
                    supplied and verified. We do not host game files.
                  </p>
                </div>
                <div className="security-links">
                  <ExternalAnchor href={vodkaReleaseUrl}>
                    Review VODKA release <ArrowUpRight size={14} />
                  </ExternalAnchor>
                  <ExternalAnchor href={vodkaChecksumsUrl}>
                    Published checksums <ArrowUpRight size={14} />
                  </ExternalAnchor>
                </div>
              </div>
              <HashChecker notify={notify} />
            </div>
          </div>
        </section>

        <section id="faq" className="section faq-section">
          <div className="container faq-layout">
            <div className="faq-intro">
              <p className="eyebrow">
                <span />
                04 / FREQUENTLY ASKED QUESTIONS
              </p>
              <h2>
                GOOD QUESTIONS<span>.</span>
                <br />
                CLEAR ANSWERS<span>.</span>
              </h2>
              <p>Everything else you need to know before you get started.</p>
              <ExternalAnchor
                href={`${repositoryUrl}/issues`}
                className="text-button"
              >
                <Github size={17} />
                Ask on GitHub
                <ArrowUpRight size={15} />
              </ExternalAnchor>
            </div>
            <div className="faq-list">
              {faqs.map((faq, index) => (
                <div
                  key={faq.question}
                  className={`faq-item ${openFaq === index ? "open" : ""}`}
                >
                  <button
                    aria-expanded={openFaq === index}
                    aria-controls={
                      openFaq === index ? `faq-answer-${index}` : undefined
                    }
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  >
                    {faq.question}
                    <ChevronDown
                      size={18}
                      className={openFaq === index ? "rotated" : ""}
                    />
                  </button>
                  {openFaq === index && (
                    <div id={`faq-answer-${index}`} className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="community-banner">
          <div className="container">
            <div>
              <span className="community-icon">
                <Heart size={24} />
              </span>
              <div>
                <h2>
                  BUILT FOR THE COMMUNITY<span>.</span>
                </h2>
                <p>Independent. Transparent. A better way to get started.</p>
              </div>
            </div>
            <ExternalAnchor
              href={repositoryUrl}
              className="button button-secondary"
            >
              <Github size={18} />
              Explore the project
              <ArrowUpRight size={17} />
            </ExternalAnchor>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <Brand footer />
              <p>Your gateway to the world of Vice City.</p>
            </div>
            <div className="footer-links">
              <a href="#downloads">Downloads</a>
              <a href="#installation">Installation guide</a>
              <a href="#security">Security</a>
              <a href="#faq">FAQ</a>
              <button onClick={install}>
                <MonitorDown size={16} />
                Install app
              </button>
            </div>
          </div>
          <div className="footer-bottom">
            <p>
              Independent fan project. Not affiliated with Rockstar Games or
              Take-Two Interactive.
              <br />
              GTA and related marks belong to their respective owners. No game
              files are hosted here.
            </p>
            <span>
              © {new Date().getFullYear()} VICE CITY{" "}
              <span className="footer-dot">·</span> Made for the community.
            </span>
          </div>
        </div>
      </footer>

      {showTop && (
        <button
          className="back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
        >
          <ArrowUp size={20} />
        </button>
      )}
      <div
        className={`toast ${toast ? "visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        <Check size={18} />
        <span>{toast}</span>
      </div>
      {installOpen && (
        <div className="modal-backdrop" onClick={() => setInstallOpen(false)}>
          <div
            className="install-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="icon-button modal-close"
              onClick={() => setInstallOpen(false)}
              aria-label="Close installation instructions"
            >
              <X size={21} />
            </button>
            <MonitorDown size={36} />
            <p className="eyebrow">TAKE VICE CITY WITH YOU</p>
            <h2 id="install-title">
              INSTALL THE APP<span>.</span>
            </h2>
            <p>
              Install VICE CITY for quick access from your home screen or
              desktop.
            </p>
            <ol>
              <li>
                <strong>Chrome / Edge:</strong> Open the browser menu and choose
                “Install app” or “Install page as app”.
              </li>
              <li>
                <strong>Safari on iPhone / iPad:</strong> Tap Share, then “Add
                to Home Screen”.
              </li>
              <li>
                <strong>Not seeing the option?</strong> Use a supported browser
                over HTTPS. The install option is available on the production
                site.
              </li>
            </ol>
            <button
              className="button button-primary"
              onClick={() => setInstallOpen(false)}
            >
              Got it <Check size={17} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
