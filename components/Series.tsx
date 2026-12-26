import { getSeries } from "@/lib/series";
import SeriesRow from "./SeriesRow";
import "./series.css";

/** Marketing in 10: the video series, as a Netflix-style billboard and row. */
export default function Series() {
  const episodes = getSeries();
  if (!episodes.length) return null;
  return (
    <section className="series" id="marketing-in-10">
      <div className="container">
        <p className="eyebrow">Original series</p>
        <h2 className="section-title">
          Marketing <em>in 10.</em>
        </h2>
        <SeriesRow episodes={episodes} />
      </div>
    </section>
  );
}
