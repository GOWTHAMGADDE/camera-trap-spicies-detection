import { useEffect, useRef, useState } from "react";
import { Crosshair, ImagePlus } from "lucide-react";
import {
  detectBatchImages,
  detectSingleImage,
  errorMessage,
} from "../services/api";
import type { Batch, Frame } from "../services/api";
import { FrameDetails, FrameList, Heading, percent } from "../ui";

function Threshold({
  label,
  value,
  change,
  disabled,
}: {
  label: string;
  value: number;
  change: (value: number) => void;
  disabled: boolean;
}) {
  return (
    <label className="slider">
      {label}
      <output className="mono">{percent(value)}</output>
      <input
        disabled={disabled}
        type="range"
        min="0.01"
        max="1"
        step=".01"
        value={value}
        onChange={(e) => change(e.currentTarget.valueAsNumber)}
      />
    </label>
  );
}
export function Workbench({ batch }: { batch: boolean }) {
  const [files, setFiles] = useState<File[]>([]);
  const [preview, setPreview] = useState("");
  const [confidence, setConfidence] = useState(0.25);
  const [overlap, setOverlap] = useState(0.45);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [frame, setFrame] = useState<Frame | null>(null);
  const [results, setResults] = useState<Batch | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const url = files[0] ? URL.createObjectURL(files[0]) : "";
    setPreview(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [files]);
  function select(next: File[]) {
    if (busy || !next.length) return;
    setFiles(batch ? next : next.slice(0, 1));
    setError("");
    setFrame(null);
    setResults(null);
  }
  async function run() {
    if (!files.length || busy) return;
    setBusy(true);
    setError("");
    setFrame(null);
    setResults(null);
    try {
      if (batch)
        setResults(await detectBatchImages(files, confidence, overlap));
      else setFrame(await detectSingleImage(files[0], confidence, overlap));
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading
        title={batch ? "Detect animals in multiple images" : "Animal species detection"}
        description={
          batch
            ? "Upload camera-trap images to identify animals across a collection."
            : "Inspect a camera-trap image and identify the animals in view."
        }
      />
      <div className="workspace">
        <section className="panel stack">
          <h2>{batch ? "Source frames" : "Source frame"}</h2>
          <input
            hidden
            ref={picker}
            type="file"
            multiple={batch}
            accept=".jpg,.jpeg,.png,.webp"
            onChange={(e) => {
              select(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={busy}
            className={"drop" + (busy ? " scan" : "")}
            onClick={() => picker.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              select(Array.from(e.dataTransfer.files));
            }}
          >
            {preview ? (
              <img src={preview} alt="Selected frame preview" />
            ) : (
              <ImagePlus size={36} />
            )}
            <strong>
              {files.length
                ? batch
                  ? files.length + " frames selected"
                  : files[0].name
                : "Drop " +
                  (batch ? "images" : "an image") +
                  " or browse files"}
            </strong>
            <small className="caption">
              {files.length ? "Choose again" : "JPEG · PNG · WebP"}
            </small>
          </button>
          {batch && files.length > 0 && (
            <details>
              <summary>View selected files</summary>
              {files.map((f, i) => (
                <p className="file-name" key={i}>
                  {f.name}
                </p>
              ))}
            </details>
          )}
        </section>
        <section className="panel stack">
          <span className="caption">Animal recognition</span>
          <h2>Detection controls</h2>
          <Threshold
            label="Minimum confidence"
            value={confidence}
            change={setConfidence}
            disabled={busy}
          />
          <Threshold
            label="Overlap threshold (IoU)"
            value={overlap}
            change={setOverlap}
            disabled={busy}
          />
          <button
            className="action"
            disabled={busy || !files.length}
            onClick={run}
          >
            <Crosshair />
            {busy ? "Analyzing…" : batch ? "Detect animals in batch" : "Detect animals"}
          </button>
          {busy && (
            <p className="busy mono" role="status">
              Processing {batch ? "frame collection" : "source frame"}…
            </p>
          )}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
        </section>
      </div>
      {frame && (
        <section className="section panel stack">
          <h2>Detection results</h2>
          <p role="status">{frame.total_detections} detections</p>
          <FrameDetails frame={frame} />
        </section>
      )}
      {results && (
        <section className="section panel stack">
          <h2>Batch results</h2>
          <p role="status">
            {results.successful} of {results.total_files} processed ·{" "}
            {results.failed} failed · {results.total_animals_detected} animals
            detected
          </p>
          <FrameList frames={results.results} />
        </section>
      )}
    </>
  );
}
