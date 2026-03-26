export type PlanLetter = "A" | "B";

export type GameState = {
  plan: PlanLetter | null;
  firstCuriosity: "yes" | "no" | null;
  secondCuriosity: "yes" | "no" | null;
  updatedAt: string | null;
};

export function emptyGameState(): GameState {
  return {
    plan: null,
    firstCuriosity: null,
    secondCuriosity: null,
    updatedAt: null,
  };
}
