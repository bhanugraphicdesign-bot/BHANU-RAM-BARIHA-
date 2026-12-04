import type { AppSettings, Project, PwaExportConfig } from "../types/project.ts";

interface ZipEntry {
  name: string;
  content: string | Uint8Array;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Generates a valid uncompressed (STORE) ZIP archive Blob entirely client-side.
 */
export function createZipBlob(entries: ZipEntry[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes =
      typeof entry.content === "string"
        ? encoder.encode(entry.content)
        : entry.content;
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local header signature
    lv.setUint16(4, 20, true); // Version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 flag
    lv.setUint16(8, 0, true); // Compression: STORE
    lv.setUint16(10, 0, true); // Mod time
    lv.setUint16(12, 0x5421, true); // Mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);

  // End of central directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const blobParts: BlobPart[] = [
    ...localParts.map((u) => new Uint8Array(u)),
    ...centralParts.map((u) => new Uint8Array(u)),
    new Uint8Array(eocd),
  ];

  return new Blob(blobParts, { type: "application/zip" });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function slugifyName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "bhanu-ram-bariha-ai-project"
  );
}

export function exportProjectGitHubZip(project: Project, html: string): void {
  const slug = slugifyName(project.name);
  const readme = `# ${project.name}

Built with **BHANU RAM BARIHA AI**.

## Publish on GitHub Pages in 3 Steps
1. Create a new repository on [github.com/new](https://github.com/new).
2. Extract this ZIP and upload \`index.html\` and \`README.md\` to your repository root (or push via Git).
3. Open **Settings → Pages → Branch: \`main\` / \`/(root)\` → Save**. Your live site will be online in ~60 seconds.
`;

  const gitignore = `node_modules/\n.DS_Store\n.env\n`;

  const blob = createZipBlob([
    { name: "index.html", content: html },
    { name: "README.md", content: readme },
    { name: ".gitignore", content: gitignore },
  ]);
  downloadBlob(blob, `${slug}-github.zip`);
}

function buildPwaIconSvg(config: PwaExportConfig): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${config.themeColor}"/>
      <stop offset="100%" stop-color="${config.backgroundColor}"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-size="220">${config.iconEmoji || "🚀"}</text>
</svg>`;
}

export function exportProjectPwaZip(
  project: Project,
  html: string,
  config: PwaExportConfig
): void {
  const slug = slugifyName(config.appName || project.name);
  const manifest = JSON.stringify(
    {
      name: config.appName || project.name,
      short_name: config.shortName || project.name.slice(0, 12),
      start_url: "./index.html",
      display: config.display || "standalone",
      background_color: config.backgroundColor || "#0D162B",
      theme_color: config.themeColor || "#3B82F6",
      icons: [
        {
          src: "./icon.svg",
          sizes: "any",
          type: "image/svg+xml",
          purpose: "any maskable",
        },
      ],
    },
    null,
    2
  );

  const sw = `const CACHE_NAME = "${slug}-v1";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
`;

  const pwaHeadSnippet = `
  <link rel="manifest" href="./manifest.json" />
  <meta name="theme-color" content="${config.themeColor}" />
  <link rel="icon" type="image/svg+xml" href="./icon.svg" />
  <script>
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      });
    }
  </script>`;

  const enhancedHtml = html.includes("</head>")
    ? html.replace("</head>", `${pwaHeadSnippet}\n</head>`)
    : `${pwaHeadSnippet}\n${html}`;

  const guide = `# ${config.appName || project.name} — Installable PWA & Android APK Guide

## 1. Host & Install as a PWA
1. Upload all files in this folder (\`index.html\`, \`manifest.json\`, \`sw.js\`, \`icon.svg\`) to any HTTPS host (Netlify Drop, Vercel, Cloudflare Pages, or GitHub Pages).
2. Open the HTTPS link in Chrome (Android) or Safari (iOS) and tap **"Add to Home Screen"** / **"Install App"**.

## 2. Turn Your PWA into an Android APK
1. Open [pwabuilder.com](https://www.pwabuilder.com) and enter your live HTTPS URL.
2. Click **Package For Stores → Android (Trusted Web Activity)** and download the signed \`.apk\` / \`.aab\` bundle.
3. Alternatively, use Google's official CLI: \`npx @bubblewrap/cli init --manifest https://your-site/manifest.json\` followed by \`npx @bubblewrap/cli build\`.
`;

  const blob = createZipBlob([
    { name: "index.html", content: enhancedHtml },
    { name: "manifest.json", content: manifest },
    { name: "sw.js", content: sw },
    { name: "icon.svg", content: buildPwaIconSvg(config) },
    { name: "INSTALL-GUIDE.md", content: guide },
  ]);
  downloadBlob(blob, `${slug}-pwa.zip`);
}

export function exportWorkspaceBackupZip(
  projects: Project[],
  settings: AppSettings
): void {
  const entries: ZipEntry[] = [
    {
      name: "bhanu-ram-bariha-ai-backup.json",
      content: JSON.stringify(
        {
          app: "BHANU RAM BARIHA AI",
          version: "v1.0.0",
          exportedAt: new Date().toISOString(),
          projectCount: projects.length,
          projects,
          settings: {
            ...settings,
            apiKeys: { openai: "", openrouter: "" },
          },
        },
        null,
        2
      ),
    },
  ];

  projects.forEach((p, idx) => {
    const html =
      p.currentVersionIndex >= 0 ? p.versions[p.currentVersionIndex]?.html : null;
    if (html) {
      entries.push({
        name: `projects/${idx + 1}-${slugifyName(p.name)}.html`,
        content: html,
      });
    }
  });

  const blob = createZipBlob(entries);
  downloadBlob(
    blob,
    `bhanu-ram-bariha-ai-workspace-${new Date().toISOString().slice(0, 10)}.zip`
  );
}
