import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Download, X, Eye } from "lucide-react";
import { errorMessage, getExportCsvUrl } from "./services/api";
import type { Frame } from "./services/api";

export function useResource<T>(fetchData: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetchData()
      .then((value) => {
        if (active) setData(value);
      })
      .catch((reason: unknown) => {
        if (active) setError(errorMessage(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchData, revision]);
  return {
    data,
    error,
    loading,
    refresh: () => setRevision((value) => value + 1),
  };
}
export function Heading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </header>
  );
}
export function Feedback({
  loading,
  error,
}: {
  loading: boolean;
  error: string;
}) {
  if (error)
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  return loading ? (
    <p className="busy mono" role="status">
      Reading field records…
    </p>
  ) : null;
}
export function ExportLink() {
  return (
    <a className="quiet" href={getExportCsvUrl()} download>
      <Download />
      Export CSV
    </a>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="overlay"
      aria-labelledby={id}
      onCancel={close}
    >
      <div className="section-head">
        <h2 id={id}>{title}</h2>
        <button className="icon-btn" onClick={close} aria-label="Close dialog">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export const percent = (value: number) => Math.round(value * 100) + "%";
export function FrameDetails({ frame }: { frame: Frame }) {
  return (
    <div className="stack">
      {frame.annotated_image_url && (
        <>
          <img
            className="result-img"
            src={frame.annotated_image_url}
            alt={"Annotated frame for " + frame.filename}
          />
          <a className="quiet" href={frame.annotated_image_url} download>
            <Download />
            Save annotated image
          </a>
        </>
      )}
      <div className="caption-row">
        <strong className="file-name">{frame.filename}</strong>
        <span className="caption">
          {Math.round(frame.processing_duration_ms)} ms
        </span>
      </div>
      {frame.detections.map((item, i) => (
        <div className="rule" key={i}>
          <div className="caption-row">
            <strong>{item.species}</strong>
            <span>{percent(item.confidence)} confidence</span>
          </div>
          <small className="caption">
            Bounds · {Object.values(item.bbox).map(Math.round).join(", ")}
          </small>
        </div>
      ))}
      {!frame.detections.length && (
        <p className="empty">
          {frame.status?.startsWith("error")
            ? frame.status
            : "No supported animals detected in this image."}
        </p>
      )}
    </div>
  );
}
export function FrameList({ frames }: { frames: Frame[] }) {
  const [selected, setSelected] = useState<Frame | null>(null);
  if (!frames.length) return <p className="empty">No matching frames.</p>;
  return (
    <>
      <div className="scroll">
        <table className="ledger">
          <thead>
            <tr>
              <th>Frame</th>
              <th>Recorded</th>
              <th>Detections</th>
              <th>Inspect</th>
            </tr>
          </thead>
          <tbody>
            {frames.map((frame, i) => (
              <tr key={frame.id ?? i}>
                <td>
                  {frame.filename}
                  {frame.status?.startsWith("error") && (
                    <p role="status">{frame.status}</p>
                  )}
                </td>
                <td>
                  {frame.upload_timestamp
                    ? new Date(frame.upload_timestamp).toLocaleDateString()
                    : "—"}
                </td>
                <td>{frame.total_detections}</td>
                <td>
                  <button
                    className="icon-btn"
                    aria-label={"Inspect " + frame.filename}
                    onClick={() => setSelected(frame)}
                  >
                    <Eye />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && (
        <Modal title="Frame record" close={() => setSelected(null)}>
          <FrameDetails frame={selected} />
        </Modal>
      )}
    </>
  );
}
