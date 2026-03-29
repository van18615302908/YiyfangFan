import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PAPER_REPO_URL = process.env.PAPER_REPO_URL ?? "https://github.com/van18615302908/paper_reading_27_summer_mle.git";
const PAPER_REPO_REF = process.env.PAPER_REPO_REF ?? "main";
const PAPER_GLOB = process.env.PAPER_GLOB ?? "*.pdf"; // repo root only

const ROOT = process.cwd();
const DATA_PATH = path.join(ROOT, "data", "content.json");
const CACHE_DIR = path.join(ROOT, ".cache");
const PAPER_DIR = path.join(CACHE_DIR, "paper_repo");

function sh(cmd, opts = {}) {
  return execSync(cmd, { stdio: "pipe", encoding: "utf8", ...opts }).trim();
}

function ensurePaperRepo() {
  fs.mkdirSync(CACHE_DIR, { recursive: true });

  // Need enough history to get per-file last commit date
  const DEPTH = Number(process.env.PAPER_CLONE_DEPTH ?? "500");

  if (!fs.existsSync(PAPER_DIR)) {
    sh(`git clone --depth ${DEPTH} --branch ${PAPER_REPO_REF} ${PAPER_REPO_URL} ${PAPER_DIR}`);
    return;
  }

  // Update existing clone
  sh(`git -C ${PAPER_DIR} fetch --depth ${DEPTH} origin ${PAPER_REPO_REF}`);
  sh(`git -C ${PAPER_DIR} checkout -f ${PAPER_REPO_REF}`);
  sh(`git -C ${PAPER_DIR} reset --hard origin/${PAPER_REPO_REF}`);
}

function listPdfFiles() {
  // Use git to list tracked files only
  const out = sh(`git -C ${PAPER_DIR} ls-tree -r --name-only HEAD`);
  const files = out
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((f) => !f.includes("/"))
    .filter((f) => f.toLowerCase().endsWith(".pdf"));

  // Optional glob constraint (root only anyway)
  if (PAPER_GLOB !== "*.pdf") {
    // very small simple glob support
    const re = new RegExp(
      "^" + PAPER_GLOB.replaceAll(".", "\\.").replaceAll("*", ".*") + "$",
      "i",
    );
    return files.filter((f) => re.test(f));
  }

  return files;
}

function getLastCommitDateIso(filePath) {
  // ISO date (YYYY-MM-DD) based on last commit affecting that file
  const out = sh(`git -C ${PAPER_DIR} log -1 --format=%cs -- "${filePath.replaceAll('"', '\\"')}"`);
  return out; // already YYYY-MM-DD
}

function titleFromFilename(filename) {
  return filename.replace(/\.pdf$/i, "").trim();
}

function main() {
  if (!fs.existsSync(DATA_PATH)) {
    throw new Error(`Missing ${DATA_PATH}`);
  }

  ensurePaperRepo();
  const pdfs = listPdfFiles();

  const data = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
  const existing = Array.isArray(data.recentPapers) ? data.recentPapers : [];

  // Map existing by title for note preservation
  const byTitle = new Map();
  for (const p of existing) {
    if (p?.title) byTitle.set(p.title, p);
  }

  const papers = pdfs
    .map((file) => {
      const title = titleFromFilename(file);
      const date = getLastCommitDateIso(file);
      const prev = byTitle.get(title);
      return {
        title,
        date,
        note: prev?.note && String(prev.note).trim().length > 0 ? prev.note : "(Imported from PDF repo. Add your notes in /admin)",
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));

  data.recentPapers = papers;

  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`Synced ${papers.length} papers into data/content.json`);
}

main();
