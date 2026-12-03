import { ArrowUpRight, ChevronDown } from "lucide-react";
import { projects } from "./data";
import { externalProps } from "./ProjectPresentation";

const source =
  projects["bioinformatics-agent-skills"].sourceUrl +
  "/tree/2974ffa23e2fc116d4fffd1cfe4c6cbfdc5c7e81/examples/multiomics";

type Sample = { id: string; intensities: number[] };
type Specimen = { id: string; rna?: Sample; protein?: Sample };

// Joined by specimen_id in the seed-73 sample manifests. Values are the four
// simulated log2 feature intensities in the corresponding matrix column.
const specimens: Specimen[] = [
  {
    id: "specimen_0",
    rna: {
      id: "transcript_0",
      intensities: [5.78, 5.75, 6.36, 6.06],
    },
    protein: {
      id: "protein_0",
      intensities: [5.75, 6.11, 6.11, 5.83],
    },
  },
  {
    id: "specimen_1",
    rna: {
      id: "transcript_1",
      intensities: [6.73, 6.79, 6.42, 6.32],
    },
    protein: {
      id: "protein_1",
      intensities: [6.47, 6.86, 6.06, 6.67],
    },
  },
  {
    id: "specimen_2",
    rna: {
      id: "transcript_2",
      intensities: [7.07, 6.82, 6.78, 7.25],
    },
    protein: {
      id: "protein_2",
      intensities: [6.95, 7.27, 7.06, 6.82],
    },
  },
  {
    id: "specimen_3",
    rna: {
      id: "transcript_3",
      intensities: [7.77, 7.4, 7.85, 7.77],
    },
    protein: {
      id: "protein_3",
      intensities: [7.6, 8.01, 7.6, 7.63],
    },
  },
  {
    id: "specimen_4",
    rna: {
      id: "transcript_4",
      intensities: [8.35, 8.12, 8.33, 8.57],
    },
    protein: {
      id: "protein_4",
      intensities: [8.56, 8.34, 8.09, 8.25],
    },
  },
  {
    id: "specimen_5",
    rna: {
      id: "transcript_5",
      intensities: [8.47, 9.14, 8.93, 8.78],
    },
    protein: {
      id: "protein_5",
      intensities: [9.0, 8.87, 8.99, 8.82],
    },
  },
  {
    id: "specimen_6",
    rna: {
      id: "transcript_6",
      intensities: [9.53, 9.61, 9.21, 9.48],
    },
    protein: {
      id: "protein_6",
      intensities: [9.51, 9.5, 9.63, 9.38],
    },
  },
  {
    id: "specimen_7",
    rna: {
      id: "transcript_7",
      intensities: [9.81, 9.97, 10.11, 10.19],
    },
  },
  {
    id: "specimen_extra",
    protein: {
      id: "protein_7",
      intensities: [10.07, 9.95, 10.22, 10.17],
    },
  },
];

function Bands({ sample }: { sample?: Sample }) {
  return (
    <div className={"assay-bands" + (sample ? "" : " empty")}>
      {sample?.intensities.map((v, feature) => (
        <i
          key={feature}
          style={{
            backgroundColor: `color-mix(in srgb, #b5f9ff ${((v - 5) / 6) * 100}%, #06335e)`,
          }}
        />
      ))}
    </div>
  );
}

export function AssayExample() {
  const unmatched = specimens.filter((s) => !s.rna || !s.protein);
  const shared = specimens.length - unmatched.length;
  return (
    <figure className="assay-plate">
      <figcaption>
        <span className="folio-label">
          Multi-omics skill · Synthetic example
        </span>
        <strong>Match the specimens first.</strong>
      </figcaption>
      <div className="assay-grid" aria-hidden="true">
        <span
          className="assay-group"
          style={{ gridColumn: "2 / span " + shared }}
        >
          {shared} shared
        </span>
        <span
          className="assay-group single"
          style={{ gridColumn: "span " + unmatched.length }}
        >
          Unpaired
        </span>
        <div className="track-labels">
          <span>RNA</span>
          <span>Protein</span>
        </div>
        {specimens.map((s) => (
          <div key={s.id} className="assay-lane" data-specimen={s.id}>
            <Bands sample={s.rna} />
            <span
              className={s.rna && s.protein ? "specimen-join" : "specimen-gap"}
            />
            <Bands sample={s.protein} />
          </div>
        ))}
      </div>
      <div className="assay-key">
        <span>Log₂ intensity</span>
        <span>
          5 <i aria-hidden="true" /> 11
        </span>
      </div>
      <p>
        Each column is one specimen. Seven can be compared across assays. The
        RNA-only and protein-only specimens drop out.
      </p>
      <div className="assay-foot">
        <details className="assay-detail">
          <summary>
            See excluded samples <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <dl>
            {unmatched.map((s) => (
              <div key={s.id}>
                <dt>{s.rna ? "RNA only" : "Protein only"}</dt>
                <dd>
                  {(s.rna ?? s.protein)?.id} → {s.id}
                </dd>
              </div>
            ))}
          </dl>
        </details>
        <a className="folio-link" href={source} {...externalProps}>
          Source example <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </figure>
  );
}
