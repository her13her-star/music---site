"use client";

import dynamic from "next/dynamic";
import PlayerBar from "./PlayerBar";
import PlayerEngine from "./PlayerEngine";

// Панель очереди нужна не сразу — подгружаем отдельным чанком
const QueuePanel = dynamic(() => import("./QueuePanel"), { ssr: false });

/** Единая точка входа глобального плеера: монтируется один раз в корневом layout */
export default function PlayerRoot() {
  return (
    <>
      <PlayerEngine />
      <PlayerBar />
      <QueuePanel />
    </>
  );
}
