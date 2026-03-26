import type { Metadata } from "next";
import { GameClient } from "./game-client";

export const metadata: Metadata = {
  title: "Un plan para tu cumple",
};

export default function GamePage() {
  return <GameClient />;
}
