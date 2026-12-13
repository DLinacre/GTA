export const repositoryUrl = "https://github.com/DLinacre/GTA";
export const vodkaUrl =
  "https://github.com/skuza-oss/vodka/releases/download/v0.7.0/VODKA-Setup.exe";
export const vodkaReleaseUrl =
  "https://github.com/skuza-oss/vodka/releases/tag/v0.7.0";
export const vodkaChecksumsUrl =
  "https://github.com/skuza-oss/vodka/releases/download/v0.7.0/SHA256SUMS.txt";
export const vodkaSha256 =
  "ce0abf26e39e8f995debce429fe40a3aebd2c2413cf762b18199d9a428b743d4";
export const qbittorrentUrl = "https://www.qbittorrent.org/";
export const qbittorrentMirrorUrl =
  "https://sourceforge.net/projects/qbittorrent/files/qbittorrent-win32/";
export const rockstarUrl = "https://www.rockstargames.com/VI";

export const resources = [
  {
    id: "vodka",
    name: "VODKA Launcher",
    category: "Software",
    keywords:
      "launcher vodka windows executable exe github third party software",
    url: vodkaUrl,
  },
  {
    id: "qbittorrent",
    name: "qBittorrent",
    category: "Software",
    keywords:
      "qbittorrent torrent magnet bitTorrent client windows software official sourceforge",
    url: qbittorrentUrl,
  },
  {
    id: "game",
    name: "Game files",
    category: "Game files",
    keywords:
      "game files gta vi grand theft auto vice city rockstar authorised authorized copyright ownership",
    url: rockstarUrl,
  },
  {
    id: "executables",
    name: "Executable files",
    category: "Executables",
    keywords:
      "executable files exe windows publisher digital signature malware scanning sha256 checksum security vodka",
    url: vodkaReleaseUrl,
  },
];

export const steps = [
  {
    number: "01",
    title: "Get the essentials",
    short: "Start with the right software.",
    icon: "download",
    detail:
      "Choose VODKA Launcher from its GitHub release if you need it, and use the official qBittorrent website for the torrent client. Check the platform and file type before downloading. VODKA is third-party software, not a GTA VI game download.",
  },
  {
    number: "02",
    title: "Install with care",
    short: "Follow the installer, not the hype.",
    icon: "monitor",
    detail:
      "Open the installer only after checking its source and signature. Follow the publisher’s prompts, read permission requests, and avoid optional bundled software. For qBittorrent, choose the Windows installer from the official website. Do not disable your antivirus to install anything.",
  },
  {
    number: "03",
    title: "Know your torrents",
    short: "Understand .torrent and magnet links.",
    icon: "magnet",
    detail:
      "A .torrent file contains metadata about files and trackers. A magnet link identifies content using a hash and can find peers without a separate .torrent file. Open either in a torrent client only when you have permission to download the content. A torrent link does not establish ownership or authorisation.",
  },
  {
    number: "04",
    title: "Verify your files",
    short: "A checksum is a useful first check.",
    icon: "filecheck",
    detail:
      "Compare a downloaded file’s SHA-256 hash with one published by the trusted source. Use the local checker below or run Get-FileHash .\\VODKA-Setup.exe -Algorithm SHA256 in PowerShell. A matching hash confirms the bytes match that published value; it does not prove the file is safe.",
  },
  {
    number: "05",
    title: "Check before you run",
    short: "Keep your security settings on.",
    icon: "shield",
    detail:
      "Inspect the file’s digital signature in Windows Properties → Digital Signatures, if present. Scan it with an up-to-date security tool and review any warnings. This hub has not independently scanned VODKA or verified its publisher identity. Do not run an executable you cannot confidently verify.",
  },
];

export const faqs = [
  {
    question: "Is this an official Rockstar Games website?",
    answer:
      "No. VICE CITY is an independent, fan-made resource hub inspired by the atmosphere of GTA VI. It is not affiliated with, endorsed by, or operated by Rockstar Games or Take-Two Interactive. GTA and related marks belong to their respective owners.",
  },
  {
    question: "Can I download GTA VI from this hub?",
    answer:
      "No game files are hosted or linked here. Game downloads will only be enabled when an authorised source has been provided and verified. For official game information and legitimate purchasing options, visit Rockstar Games. Never assume that a torrent or a third-party download is authorised.",
  },
  {
    question: "Is VODKA Launcher safe to install?",
    answer:
      "This hub has not independently scanned VODKA or verified its publisher identity or digital signature. The GitHub release and asset metadata were checked, but that is not a security audit. Review the release, compare the published checksum, scan the file with a trusted security tool, and inspect any signature before running it.",
  },
  {
    question: "Where should I download qBittorrent?",
    answer:
      "Use the official qBittorrent website as your primary source. Choose the Windows installer, then follow the installation prompts. The project’s SourceForge directory is also listed as a secondary mirror. Do not use unofficial repackagers or installers that add unrelated software.",
  },
  {
    question: "What is the difference between a torrent and a magnet link?",
    answer:
      "A .torrent file holds metadata used by a BitTorrent client. A magnet link identifies the content with a hash and lets the client discover peers without that separate file. Neither format proves that downloading or sharing the content is authorised. Only use content you have permission to access.",
  },
  {
    question: "How do I check a SHA-256 checksum?",
    answer:
      "Use the local file checker in the Security section, or run Get-FileHash .\\VODKA-Setup.exe -Algorithm SHA256 in Windows PowerShell. Compare the full result with the checksum published by the source. For VODKA v0.7.0, GitHub reports a digest and the release includes SHA256SUMS.txt. A matching hash is not a malware scan.",
  },
  {
    question: "Should I disable antivirus to run an installer?",
    answer:
      "No. Keep your security protections enabled. If a security tool warns you, stop and investigate the source, publisher and signature. Do not bypass warnings just to make a download work. If you cannot establish trust, do not run the file.",
  },
];
