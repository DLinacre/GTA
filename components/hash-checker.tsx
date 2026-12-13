"use client";

import { useRef, useState } from "react";
import {
  Check,
  Copy,
  FileCheck2,
  Fingerprint,
  LoaderCircle,
  Upload,
  X,
} from "lucide-react";
import { vodkaSha256 } from "@/lib/resources";
import { copyText } from "@/lib/clipboard";

export function HashChecker({ notify }: { notify: (message: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const generation = useRef(0);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [progress, setProgress] = useState(0);
  const [hash, setHash] = useState("");
  const [expected, setExpected] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function calculate(file: File) {
    const current = ++generation.current;
    setBusy(true);
    setHash("");
    setError("");
    setProgress(0);
    setFileName(file.name);
    setFileSize(file.size);
    try {
      const { createSHA256 } = await import("hash-wasm");
      const hasher = await createSHA256();
      hasher.init();
      const chunkSize = 4 * 1024 * 1024;
      for (let offset = 0; offset < file.size; offset += chunkSize) {
        if (generation.current !== current) return;
        const chunk = await file
          .slice(offset, offset + chunkSize)
          .arrayBuffer();
        hasher.update(new Uint8Array(chunk));
        setProgress(
          Math.round(Math.min((offset + chunkSize) / file.size, 1) * 100),
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      if (generation.current === current) {
        setHash(hasher.digest());
        setProgress(100);
      }
    } catch {
      if (generation.current === current)
        setError("This file could not be read. Please select it again.");
    } finally {
      if (generation.current === current) setBusy(false);
    }
  }

  function clear() {
    generation.current += 1;
    setFileName("");
    setFileSize(0);
    setHash("");
    setProgress(0);
    setBusy(false);
    setError("");
    if (input.current) input.current.value = "";
  }

  async function copyHash() {
    try {
      await copyText(hash);
      notify("SHA-256 copied to clipboard");
    } catch {
      notify("Clipboard unavailable. Select and copy the checksum manually.");
    }
  }

  const cleanExpected = expected.trim().toLowerCase();
  const validExpected = /^[a-f0-9]{64}$/.test(cleanExpected);
  const matches = validExpected && hash && hash === cleanExpected;

  return (
    <div className="hash-checker" id="hash-checker">
      <div className="checker-heading">
        <span className="checker-icon">
          <Fingerprint size={24} />
        </span>
        <div>
          <h3>Verify a file locally</h3>
          <p>Your file stays on your device. Always.</p>
        </div>
        <span className="local-label">
          <span /> LOCAL ONLY
        </span>
      </div>
      <input
        ref={input}
        type="file"
        className="sr-only"
        aria-label="Choose a file to calculate its SHA-256 hash"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void calculate(file);
        }}
      />
      <div className="file-drop">
        {fileName ? (
          <>
            <FileCheck2 size={24} />
            <div>
              <strong>{fileName}</strong>
              <span>
                {(fileSize / 1024 / 1024).toFixed(2)} MiB ·{" "}
                {busy ? `Calculating ${progress}%` : "Ready"}
              </span>
            </div>
            <button
              className="icon-button"
              onClick={clear}
              aria-label="Clear selected file"
            >
              <X size={18} />
            </button>
          </>
        ) : (
          <>
            <Upload size={25} />
            <div>
              <strong>Choose a file to check</strong>
              <span>SHA-256 · No upload required</span>
            </div>
            <button
              className="button button-small button-secondary"
              onClick={() => input.current?.click()}
            >
              Browse files
            </button>
          </>
        )}
      </div>
      {busy && (
        <div
          className="hash-progress"
          role="progressbar"
          aria-label="Hash calculation progress"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      )}
      <label className="expected-label" htmlFor="expected-hash">
        Expected SHA-256 <span>(optional)</span>
      </label>
      <input
        id="expected-hash"
        className="hash-input"
        placeholder="Paste the checksum from a trusted source"
        value={expected}
        onChange={(e) => setExpected(e.target.value)}
        spellCheck={false}
        autoComplete="off"
        aria-invalid={Boolean(expected) && !validExpected}
      />
      <button
        className="text-button use-hash"
        onClick={() => setExpected(vodkaSha256)}
      >
        Use GitHub-reported VODKA v0.7.0 hash <span>↗</span>
      </button>
      {expected && !validExpected && (
        <p className="hash-message warning">
          Enter a 64-character hexadecimal SHA-256 checksum.
        </p>
      )}
      {error && (
        <p className="hash-message error" role="alert">
          {error}
        </p>
      )}
      {hash && (
        <div className="hash-result">
          <div>
            <span>CALCULATED SHA-256</span>
            <button
              onClick={copyHash}
              className="icon-button"
              aria-label="Copy calculated SHA-256"
            >
              <Copy size={15} />
            </button>
          </div>
          <code>{hash}</code>
          {validExpected ? (
            <p
              className={`hash-message ${matches ? "success" : "error"}`}
              role="status"
            >
              {matches ? <Check size={16} /> : <X size={16} />}
              {matches
                ? "Match — the file matches your supplied checksum."
                : "Mismatch — this file does not match your supplied checksum."}
            </p>
          ) : (
            <p className="hash-message">
              Compare this value with a checksum from a trusted source.
            </p>
          )}
        </div>
      )}
      {busy && (
        <p className="hash-message">
          <LoaderCircle size={15} className="spin" /> Calculating locally…
        </p>
      )}
      <p className="checker-note">
        A matching hash is not a malware scan or a guarantee of safety.
      </p>
    </div>
  );
}
