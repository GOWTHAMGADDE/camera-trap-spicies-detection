import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { getDetectionsHistory, getSpeciesList } from "../services/api";
import { ExportLink, Feedback, FrameList, Heading, useResource } from "../ui";

const loadFrames = () => getDetectionsHistory(0, 100);
export function Archive() {
  const { data, loading, error, refresh } = useResource(loadFrames);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const rows =
    data?.items.filter(
      (frame) =>
        frame.filename.toLowerCase().includes(term) ||
        frame.detections.some((d) => d.species.toLowerCase().includes(term)),
    ) ?? [];
  return (
    <>
      <Heading
        title="Observation archive"
        description="Inspect saved frames, bounding boxes, and individual detections."
      >
        <ExportLink />
      </Heading>
      <div className="toolbar">
        <input
          type="search"
          aria-label="Search recent frames by filename or species"
          placeholder="Search filename or species"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="quiet" disabled={loading} onClick={refresh}>
          <RefreshCw />
          Refresh
        </button>
      </div>
      <Feedback loading={loading} error={error} />
      {data && (
        <section className="section">
          <p className="caption">
            {rows.length} matching · {data.items.length} latest frames ·{" "}
            {data.total} archived
          </p>
          <FrameList frames={rows} />
        </section>
      )}
    </>
  );
}
export function Catalog() {
  const { data, loading, error, refresh } = useResource(getSpeciesList);
  const [query, setQuery] = useState("");
  const rows =
    data?.filter((s) =>
      s.species_name.toLowerCase().includes(query.trim().toLowerCase()),
    ) ?? [];
  return (
    <>
      <Heading
        title="Species index"
        description="Browse the model’s registered classes and their observation counts."
      />
      <div className="toolbar">
        <input
          type="search"
          aria-label="Search model classes"
          placeholder="Search model classes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="quiet" onClick={refresh} disabled={loading}>
          <RefreshCw />
          Refresh
        </button>
      </div>
      <Feedback loading={loading} error={error} />
      {data && (
        <section className="section">
          <p className="kicker">{rows.length} matching classes</p>
          <div className="catalog">
            {rows.map((s) => (
              <article key={s.class_id}>
                <span className="caption">Class {s.class_id}</span>
                <h3>{s.species_name}</h3>
                <p>{s.observations_count} observations</p>
              </article>
            ))}
          </div>
          {!rows.length && (
            <p className="empty">No classes match this search.</p>
          )}
        </section>
      )}
    </>
  );
}
export function Methodology() {
  return (
    <>
      <Heading
        title="Methodology"
        description="How a camera-trap capture becomes a searchable observation."
      />
      <div className="notes">
        {[
          [
            "Field sampling",
            "Motion-triggered cameras collect frames around the clock. Changes in foliage and lighting can trigger empty captures, adding to the work of reviewing a survey.",
          ],
          [
            "Detection and classification",
            "The backend runs YOLOv8 on each uploaded frame. Each prediction includes a class label, confidence score, and bounding box in image coordinates.",
          ],
          [
            "Review controls",
            "The confidence threshold filters low-scoring predictions. The intersection-over-union threshold controls how much overlap is allowed when suppressing duplicate boxes. Review annotated frames alongside the original capture.",
          ],
          [
            "Observation archive",
            "FastAPI stores frame records and individual observations in SQLite through SQLAlchemy. The archive supports visual inspection, species summaries, and CSV export for field reports.",
          ],
          [
            "Evaluation",
            "Use labeled test images to evaluate precision, recall, and mean average precision. Processing duration measures inference latency per frame. Repeated sightings contribute separate observations.",
          ],
        ].map(([title, body]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </>
  );
}
