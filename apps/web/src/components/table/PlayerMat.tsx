import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AssetCard } from "../game/AssetCard";
import { MissionCard } from "../game/MissionCard";
import { cardWidthHand } from "../game/cardSizes";
import type { ViewerPlayerMatView } from "../../view/playerMatView";
import { galleryMissionsById } from "../../fixtures/zoneFixtures";
import { ownerGalleryAssetCardsById } from "../../fixtures/sectorAssetCards";
import type { TableCardInspectTarget } from "../../view/marketCardInspect";
import { Typography } from "../Typography/Typography";
import { InspectableMarketCard } from "./InspectableMarketCard";
import styles from "./PlayerMat.module.css";

const playerMatCardWidth = cardWidthHand;

export function PlayerMat({
  mat,
  onInspectCard,
}: {
  readonly mat: ViewerPlayerMatView;
  readonly onInspectCard?: (target: TableCardInspectTarget) => void;
}) {
  const [collapsed, setCollapsed] = useState(true);
  const matRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const ignoreCloseUntil = useRef(0);
  const panelId = useId();
  const closePanel = useCallback(() => setCollapsed(true), []);
  const missionCount = mat.heldMissionIds.length;
  const componentCount = mat.uninstalledComponentIds.length;
  const summary = `${missionCount} mission${missionCount === 1 ? "" : "s"} · ${componentCount} uninstalled`;

  const onToggle = useCallback(() => {
    setCollapsed((value) => {
      if (value) {
        ignoreCloseUntil.current = performance.now() + 250;
      }
      return !value;
    });
  }, []);

  useEffect(() => {
    if (collapsed) return;
    ignoreCloseUntil.current = performance.now() + 250;
  }, [collapsed]);

  useEffect(() => {
    if (collapsed) return;
    const onPointerDown = (event: PointerEvent) => {
      if (performance.now() < ignoreCloseUntil.current) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target)) return;
      if (matRef.current?.contains(target)) return;
      if (target instanceof Element) {
        if (
          target.closest("[data-market-card-inspector]") ||
          target.closest("[data-market-discard-inspector]") ||
          target.closest("[data-map-hex-inspector]")
        ) {
          return;
        }
      }
      closePanel();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, [closePanel, collapsed]);

  useEffect(() => {
    if (collapsed) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closePanel, collapsed]);

  return (
    <section ref={matRef} className={styles.mat} aria-label="Player mat">
      <header className={styles.barHead}>
        <button
          type="button"
          className={collapsed ? styles.toggle : `${styles.toggle} ${styles.toggleOpen}`}
          aria-expanded={!collapsed}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <Typography variant="overline" className={styles.sectionLabel}>
            Missions &amp; components
          </Typography>
          <Typography variant="caption" className={styles.summary}>
            {summary}
          </Typography>
          <span className={styles.chevron} aria-hidden="true">
            {collapsed ? "▲" : "▼"}
          </span>
        </button>
      </header>
      {!collapsed ? (
        <div ref={panelRef} id={panelId} className={styles.body}>
          <div className={styles.missionsBlock}>
            <div className={styles.sectionHead}>
              <Typography variant="overline" className={styles.sectionLabel}>
                Held missions
              </Typography>
            </div>
            <div className={styles.cardRow}>
              {mat.heldMissionIds.length === 0 ? (
                <Typography variant="caption" className={styles.emptyHint}>
                  None
                </Typography>
              ) : (
                mat.heldMissionIds.map((id) => {
                  const mission = galleryMissionsById[id];
                  if (!mission) {
                    return null;
                  }
                  const card = (
                    <MissionCard
                      catalogueId={mission.id}
                      title={mission.title}
                      text={mission.text}
                      voidMatter={mission.voidMatter}
                      width={playerMatCardWidth}
                    />
                  );
                  return (
                    <div key={id}>
                      {onInspectCard ? (
                        <InspectableMarketCard
                          label={mission.title}
                          onInspect={() => onInspectCard({ kind: "mission", catalogueId: mission.id })}
                        >
                          {card}
                        </InspectableMarketCard>
                      ) : (
                        card
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className={styles.componentsBlock}>
            <div className={styles.sectionHead}>
              <Typography variant="overline" className={styles.sectionLabel}>
                Uninstalled components
              </Typography>
            </div>
            <div className={styles.cardRow}>
              {mat.uninstalledComponentIds.length === 0 ? (
                <Typography variant="caption" className={styles.emptyHint}>
                  None
                </Typography>
              ) : (
                mat.uninstalledComponentIds.map((catalogueId, index) => {
                  const component = ownerGalleryAssetCardsById[catalogueId];
                  if (!component) {
                    return null;
                  }
                  const card = <AssetCard {...component} width={playerMatCardWidth} />;
                  return (
                    <div key={`${catalogueId}-${index}`}>
                      {onInspectCard ? (
                        <InspectableMarketCard
                          label={component.title}
                          onInspect={() => onInspectCard({ kind: "asset", catalogueId })}
                        >
                          {card}
                        </InspectableMarketCard>
                      ) : (
                        card
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}