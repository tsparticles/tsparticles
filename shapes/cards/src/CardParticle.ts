import type { ICardData } from "./ICardData.js";

export interface CardParticle {
  cardData?: ICardData;
  shapeData?: ICardData;
  isShowingBack(): boolean;
}
