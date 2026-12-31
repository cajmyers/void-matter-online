import type { TableMarketsView } from "../../view/tableMarketsView";
import {
  galleryCrewMarketZoneView,
  galleryMissionMarketZoneView,
  gallerySectorMarketZoneViews,
} from "../zoneFixtures";

/** Full gallery markets for Stage 1d table fixtures (engine markets arrive in Stage 4). */
export const scenarioGalleryMarkets: TableMarketsView = {
  sectors: gallerySectorMarketZoneViews(),
  crew: galleryCrewMarketZoneView(),
  mission: galleryMissionMarketZoneView(),
};