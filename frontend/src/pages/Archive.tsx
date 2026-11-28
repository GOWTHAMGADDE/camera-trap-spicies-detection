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
        title="Detection history"
        description="Review which animals were detected in each camera-trap image."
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
        title="Supported animals"
        description="Explore the animal labels this detector recognizes and their sighting counts."
      />
      <div className="toolbar">
        <input
          type="search"
          aria-label="Search animals"
          placeholder="Search animals"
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
          <p className="kicker">{rows.length} matching animals</p>
          <div className="catalog">
            {rows.map((s) => (
              <article key={s.class_id}>
                <h3>{s.species_name}</h3>
                <p>{s.observations_count} observations</p>
              </article>
            ))}
          </div>
          {!rows.length && (
            <p className="empty">No animals match this search.</p>
          )}
        </section>
      )}
    </>
  );
}
