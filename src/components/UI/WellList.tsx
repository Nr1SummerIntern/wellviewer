import type { VisibleWell } from "../../types/visibleWell.ts";

type Props = {
  wells: VisibleWell[];
  selectedWellId?: string;
  onSelectWell: (well: VisibleWell) => void;
  onToggleVisibility: (wellId: string) => void;
};

export function WellList({
  wells,
  selectedWellId,
  onSelectWell,
  onToggleVisibility,
}: Props) {
  return (
    <div className="well-list">
      <h2>Wells</h2>

      {wells.map((well) => (
        <div
          key={well.id}
          className={`well-list-item ${
            well.id === selectedWellId ? "selected" : ""
          }`}
        >
          <button onClick={() => onSelectWell(well)}>{well.name}</button>

          <button
            className="visibility-button"
            onClick={() => onToggleVisibility(well.id)}
            title={well.visible ? "Hide well" : "Show well"}
            aria-label={`${well.visible ? "Hide" : "Show"} ${well.name}`}
          >
            <svg
              aria-hidden="true"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {well.visible ? (
                <>
                  <path d="M2 12Q6 4.5 12 4.5T22 12Q18 19.5 12 19.5T2 12Z" />
                  <circle cx="12" cy="12" r="3.2" />
                </>
              ) : (
                <path d="M3 3l18 18M9.5 4.8Q17 3 22 12q-1 2-2.6 3.6M6 6.8Q3.5 9 2 12q5 9 14 7M9.7 9.7a3.2 3.2 0 0 0 4.6 4.6" />
              )}
            </svg>
          </button>

        </div>
      ))}
    </div>
  );
}
