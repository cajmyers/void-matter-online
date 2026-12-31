import { LayoutBoardFigure } from "../../../components/dev/LayoutBoardFigure";
import { HexDefs } from "../../../components/hex/HexTile";
import { Typography } from "../../../components/Typography/Typography";
import {
  allStartsEquidistantFromCentral,
  startNexusDistancesFromCentral,
} from "../../../fixtures/board/boardLayoutDistance";
import {
  board2SeatHexes,
  board2SeatRowWidths,
  centralNexus2Seat,
  outerRimNexus2Seat,
} from "../../../fixtures/board/boardLayout2Seat";
import {
  board3SeatHexes,
  board3SeatRowWidths,
  centralNexus3Seat,
  outerRimNexus3SeatBySeat,
} from "../../../fixtures/board/boardLayout3Seat";
import { board4SeatHexes, outerRimNexusCoord } from "../../../fixtures/board/boardLayout4Seat";
import { Figure } from "../GalleryPage/Figure";
import galleryStyles from "../GalleryPage/GalleryPage.module.css";
import styles from "./BoardLayoutsPage.module.css";

function formatStarts(layout: {
  readonly central: { readonly q: number; readonly r: number };
  readonly starts: readonly { readonly q: number; readonly r: number }[];
}): string {
  const distances = startNexusDistancesFromCentral(layout.central, layout.starts);
  const equidistant = allStartsEquidistantFromCentral(layout.central, layout.starts);
  const coordText = layout.starts.map((start, index) => `N${index + 1} (${start.q},${start.r})`).join(" · ");
  return `${coordText} — distances from centre: ${distances.join(", ")}${equidistant ? " (equidistant ✓)" : ""}`;
}

/** Stage 1c: render 2/3/4-seat layouts for `MAP-1` / `Q1` verification. */
export default function BoardLayoutsPage() {
  const starts2 = [outerRimNexus2Seat(1), outerRimNexus2Seat(2)];
  const starts3 = ([1, 2, 3] as const).map((seat) => outerRimNexus3SeatBySeat[seat]);
  const starts4 = ([1, 2, 3, 4] as const).map((seat) => outerRimNexusCoord(seat));

  return (
    <div className={styles.page}>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden="true">
        <HexDefs />
      </svg>

      <header className={styles.intro}>
        <Typography variant="overline">Stage 1c</Typography>
        <Typography variant="h1">Board layouts</Typography>
        <Typography variant="body1">
          Minimal map previews for Appendix A seat counts (`MAP-1`). Central Nexus and start Outer Rim tiles only; every
          other hex is face-down. Owner signed off 2-, 3-, and 4-seat transcriptions (`Q1`, `Q18` → `MAP-1`).
        </Typography>
      </header>

      <section className={galleryStyles.section}>
        <Typography variant="h3">2 seats (19 hexes)</Typography>
        <div className={galleryStyles.group}>
          <Figure
            name="hexDisc(2)"
            note={`Rows ${board2SeatRowWidths.join("-")}. ${formatStarts({ central: centralNexus2Seat, starts: starts2 })}`}
          >
            <LayoutBoardFigure
              hexes={board2SeatHexes}
              central={centralNexus2Seat}
              outerRimBySeat={{ 1: starts2[0], 2: starts2[1] }}
              preset={{ kind: "2seat" }}
              ariaLabel="2-seat board"
            />
          </Figure>
        </div>
      </section>

      <section className={galleryStyles.section}>
        <Typography variant="h3">3 seats (28 hexes)</Typography>
        <div className={galleryStyles.group}>
          <Figure
            name="Rulebook layout (`boardLayout3Seat`)"
            note={`Rows ${board3SeatRowWidths.join("-")}. ${formatStarts({ central: centralNexus3Seat, starts: starts3 })}`}
          >
            <LayoutBoardFigure
              hexes={board3SeatHexes}
              central={centralNexus3Seat}
              outerRimBySeat={outerRimNexus3SeatBySeat}
              preset={{ kind: "3seat" }}
              ariaLabel="3-seat board"
            />
          </Figure>
        </div>
      </section>

      <section className={galleryStyles.section}>
        <Typography variant="h3">4 seats (37 hexes, fixture reference)</Typography>
        <div className={galleryStyles.group}>
          <Figure
            name="hexDisc(3)"
            note={`Played on #/ via midGame4SeatView. ${formatStarts({ central: { q: 0, r: 0 }, starts: starts4 })}`}
          >
            <LayoutBoardFigure
              hexes={board4SeatHexes}
              central={{ q: 0, r: 0 }}
              outerRimBySeat={{
                1: starts4[0],
                2: starts4[1],
                3: starts4[2],
                4: starts4[3],
              }}
              preset={{ kind: "4seat" }}
              ariaLabel="4-seat board"
            />
          </Figure>
        </div>
      </section>
    </div>
  );
}