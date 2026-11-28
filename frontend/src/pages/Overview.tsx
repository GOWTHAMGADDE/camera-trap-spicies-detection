import { ArrowUpRight, Crosshair, RefreshCw } from "lucide-react";
import { getStatistics } from "../services/api";
import type { SpeciesStat } from "../services/api";
import {
  ExportLink,
  Feedback,
  FrameList,
  Heading,
  percent,
  useResource,
} from "../ui";

function Distribution({
  rows,
  total,
  confidence = false,
}: {
  rows: SpeciesStat[];
  total: number;
  confidence?: boolean;
}) {
  return (
    <>
      {rows.length ? (
        rows.map((row) => (
          <div className="bar-row" key={row.class_id}>
            <span>{row.species_name}</span>
            <span className="mono">
              {confidence
                ? percent(row.average_confidence)
                : row.count + " · " + percent(row.count / total)}
            </span>
            <div className="track">
              <span
                style={{
                  width: percent(
                    confidence ? row.average_confidence : row.count / total,
                  ),
                }}
              />
            </div>
          </div>
        ))
      ) : (
        <p className="empty">Species appear here after detection.</p>
      )}
    </>
  );
}
export function Overview({ reports = false }: { reports?: boolean }) {
  const { data, loading, error, refresh } = useResource(getStatistics);
  const latest = data?.recent_detections[0];
  const metrics = data && [
    ["Frames analyzed", data.total_images_analyzed],
    ["Animals detected", data.total_animals_detected],
    ["Species observed", data.total_unique_species],
    ["Mean confidence", percent(data.average_confidence)],
  ];
  return (
    <>
      <Heading
        title={reports ? "Field analytics" : "Field overview"}
        description={
          reports
            ? "Compare species frequency and model confidence across recorded frames."
            : "Wildlife observations from your camera-trap archive."
        }
      >
        {reports ? (
          <ExportLink />
        ) : (
          <a href="#detect" className="action">
            <Crosshair />
            Analyze a frame
          </a>
        )}
      </Heading>
      <Feedback loading={loading} error={error} />
      {metrics && (
        <div className="metrics">
          {metrics.map(([label, value]) => (
            <div key={label} className="metric">
              <span className="caption">{label}</span>
              <strong>{value.toLocaleString()}</strong>
            </div>
          ))}
        </div>
      )}
      {data && (
        <>
          <div className="spread">
            {reports ? (
              <section className="panel">
                <h2>Observation counts</h2>
                <Distribution
                  rows={data.species_distribution}
                  total={data.total_animals_detected}
                />
              </section>
            ) : (
              <section>
                <div className="section-head">
                  <h2>Latest capture</h2>
                  <span className="caption">Annotated frame</span>
                </div>
                {latest ? (
                  <figure className="plate">
                    {latest.annotated_image_url && (
                      <img
                        src={latest.annotated_image_url}
                        alt={"Latest annotated capture, " + latest.filename}
                      />
                    )}
                    <figcaption>
                      <span>{latest.filename}</span>
                      <span className="mono">#{latest.id}</span>
                    </figcaption>
                  </figure>
                ) : (
                  <p className="empty">
                    Analyze your first frame to see it here.
                  </p>
                )}
              </section>
            )}
            <section className="panel">
              <span className="kicker">Observation index</span>
              <h2>{reports ? "Mean confidence" : "Species distribution"}</h2>
              <Distribution
                rows={
                  reports
                    ? data.species_distribution
                    : data.species_distribution.slice(0, 8)
                }
                total={data.total_animals_detected}
                confidence={reports}
              />
              {!reports && (
                <a href="#reports" className="quiet">
                  View analytics <ArrowUpRight />
                </a>
              )}
            </section>
          </div>
          {reports ? (
            <section className="section">
              <h2>Distribution summary</h2>
              <div className="scroll">
                <table className="ledger">
                  <thead>
                    <tr>
                      <th>Species</th>
                      <th>Observations</th>
                      <th>Share</th>
                      <th>Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.species_distribution.map((row) => (
                      <tr key={row.class_id}>
                        <td>{row.species_name}</td>
                        <td>{row.count}</td>
                        <td>
                          {percent(row.count / data.total_animals_detected)}
                        </td>
                        <td>{percent(row.average_confidence)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <section className="section rule">
              <div className="section-head">
                <h2>Recent observations</h2>
                <a className="quiet" href="#history">
                  Open archive <ArrowUpRight />
                </a>
              </div>
              <FrameList frames={data.recent_detections} />
            </section>
          )}
        </>
      )}
      <button className="quiet" disabled={loading} onClick={refresh}>
        <RefreshCw />
        Refresh records
      </button>
    </>
  );
}
