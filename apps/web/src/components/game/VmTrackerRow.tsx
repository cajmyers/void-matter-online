import type { FactionPoolView } from "./FactionPoolCounts";
import type { SeatNumber } from "./resources";
import type { RivalStripView } from "../../view/rivalStripView";
import { SeatVmChip } from "./SeatVmChip";
import styles from "./VmTrackerRow.module.css";

export interface SeatVmEntry {
  readonly seat: SeatNumber;
  readonly label: string;
  readonly voidMatterTaken: number;
  readonly pool: FactionPoolView;
  readonly activeTurn?: boolean;
  readonly firstPlayer?: boolean;
}

export function VmTrackerRow({
  seats,
  viewerSeat,
  rivals = [],
  openRivalSeat = null,
  onRivalSeatPress,
}: {
  readonly seats: readonly SeatVmEntry[];
  readonly viewerSeat?: SeatNumber;
  readonly rivals?: readonly RivalStripView[];
  readonly openRivalSeat?: SeatNumber | null;
  readonly onRivalSeatPress?: (seat: SeatNumber) => void;
}) {
  const rivalSeats = new Set(rivals.map((rival) => rival.seat));

  return (
    <div className={styles.row} role="list" aria-label="Void Matter by seat">
      {seats.map((entry) => {
        const isRival = viewerSeat !== undefined && entry.seat !== viewerSeat && rivalSeats.has(entry.seat);
        return (
          <div key={entry.seat} role="listitem">
            <SeatVmChip
              seat={entry.seat}
              label={entry.label}
              voidMatterTaken={entry.voidMatterTaken}
              pool={entry.pool}
              active={entry.activeTurn ?? false}
              firstPlayer={entry.firstPlayer ?? false}
              compact
              fleetOpen={openRivalSeat === entry.seat}
              onPress={isRival && onRivalSeatPress ? () => onRivalSeatPress(entry.seat) : undefined}
            />
          </div>
        );
      })}
    </div>
  );
}