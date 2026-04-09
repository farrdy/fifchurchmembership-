#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Export Cursor agent activity transcripts to PDF
 * Run: node scripts/export-cursor-activity-to-pdf.js
 */

const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

// Try common Cursor transcript locations
const home = process.env.USERPROFILE || process.env.HOME || "";
const candidates = [
  path.join(home, ".cursor", "projects", "c-projects-REACT-PROJECTS-ChurchMembership", "agent-transcripts"),
  path.join(process.cwd(), ".cursor", "agent-transcripts"),
  path.join(home, ".cursor", "agent-transcripts"),
  path.join(process.cwd(), "agent-transcripts"),
];

function findTranscriptsDir() {
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  // Fallback: scan .cursor/projects for ChurchMembership
  const projectsDir = path.join(home, ".cursor", "projects");
  if (fs.existsSync(projectsDir)) {
    const projects = fs.readdirSync(projectsDir);
    const match = projects.find((p) => p.toLowerCase().includes("churchmembership"));
    if (match) {
      const dir = path.join(projectsDir, match, "agent-transcripts");
      if (fs.existsSync(dir)) return dir;
    }
  }
  return candidates[0];
}

const TRANSCRIPTS_DIR = findTranscriptsDir();

const OUTPUT_PATH = path.join(
  process.cwd(),
  "cursor-activity-export.pdf"
);

function extractTextFromContent(content) {
  if (!Array.isArray(content)) return "";
  return content
    .map((c) => (c.type === "text" ? c.text : ""))
    .filter(Boolean)
    .join("\n");
}

function parseJsonlFile(filePath) {
  const lines = fs.readFileSync(filePath, "utf-8").split("\n").filter(Boolean);
  const entries = [];
  for (const line of lines) {
    try {
      const obj = JSON.parse(line);
      const role = obj.role || "unknown";
      const content = obj.message?.content ?? obj.content ?? [];
      const text = extractTextFromContent(content);
      if (text.trim()) {
        entries.push({ role, text: text.trim() });
      }
    } catch {
      // skip invalid lines
    }
  }
  return entries;
}

function findJsonlFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of items) {
    const fullPath = path.join(dir, item.name);
    if (item.isDirectory()) {
      findJsonlFiles(fullPath, files);
    } else if (item.isFile() && item.name.endsWith(".jsonl")) {
      files.push(fullPath);
    }
  }
  return files;
}

function main() {
  if (!fs.existsSync(TRANSCRIPTS_DIR)) {
    console.error("Transcripts directory not found:", TRANSCRIPTS_DIR);
    process.exit(1);
  }

  const jsonlFiles = findJsonlFiles(TRANSCRIPTS_DIR);
  const allEntries = [];

  for (const file of jsonlFiles) {
    const rel = path.relative(TRANSCRIPTS_DIR, file);
    const entries = parseJsonlFile(file);
    if (entries.length) {
      allEntries.push({ source: rel, entries });
    }
  }

  if (allEntries.length === 0) {
    console.error("No transcript data found.");
    process.exit(1);
  }

  const doc = new PDFDocument({ margin: 50, size: "A4" });
  const stream = fs.createWriteStream(OUTPUT_PATH);
  doc.pipe(stream);

  doc.fontSize(18).font("Helvetica-Bold").text("Cursor Activity Export", { align: "center" });
  doc.moveDown(0.5);
  doc.fontSize(10).font("Helvetica").text(`Generated: ${new Date().toISOString()}`, { align: "center" });
  doc.text(`Transcripts from: ${TRANSCRIPTS_DIR}`, { align: "center", fontSize: 8 });
  doc.moveDown(1);

  // Include AGENTS.md and rules if present
  const agentsPath = path.join(process.cwd(), "AGENTS.md");
  const rulesDir = path.join(process.cwd(), ".cursor", "rules");
  if (fs.existsSync(agentsPath)) {
    doc.fontSize(12).font("Helvetica-Bold").text("Project Instructions (AGENTS.md)", { underline: true });
    doc.moveDown(0.3);
    doc.fontSize(9).font("Helvetica").text(fs.readFileSync(agentsPath, "utf-8"), { lineGap: 2 });
    doc.moveDown(1);
  }
  if (fs.existsSync(rulesDir)) {
    const rules = fs.readdirSync(rulesDir).filter((f) => f.endsWith(".mdc"));
    for (const f of rules) {
      const content = fs.readFileSync(path.join(rulesDir, f), "utf-8");
      doc.fontSize(11).font("Helvetica-Bold").text(`Rule: ${f}`, { underline: true });
      doc.moveDown(0.3);
      doc.fontSize(9).font("Helvetica").text(content.slice(0, 3000) + (content.length > 3000 ? "\n[...]" : ""), { lineGap: 2 });
      doc.moveDown(0.5);
    }
    doc.moveDown(1);
  }

  doc.fontSize(12).font("Helvetica-Bold").text("Conversation Transcripts", { underline: true });
  doc.moveDown(0.5);

  for (const { source, entries } of allEntries) {
    doc.fontSize(12).font("Helvetica-Bold").text(`Session: ${source}`, { underline: true });
    doc.moveDown(0.5);

    for (const { role, text } of entries) {
      const label = role === "user" ? "User" : role === "assistant" ? "Assistant" : role;
      doc.fontSize(10).font("Helvetica-Bold").fillColor(role === "user" ? "#1e40af" : "#059669").text(`${label}:`);
      doc.font("Helvetica").fillColor("#000000");
      const lines = text.split("\n");
      const maxLines = 80;
      const toShow = lines.length > maxLines ? lines.slice(0, maxLines).join("\n") + "\n[... truncated ...]" : text;
      doc.fontSize(9).text(toShow, { align: "left", lineGap: 2 });
      doc.moveDown(0.5);
    }
    doc.moveDown(1);
  }

  doc.end();

  stream.on("finish", () => {
    console.log("PDF exported to:", OUTPUT_PATH);
  });

  stream.on("error", (err) => {
    console.error("Error writing PDF:", err);
    process.exit(1);
  });
}

main();
