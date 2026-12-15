
import "./gameScreen.css";
import ArcadeMenu from "../ArcadeMenu/ArcadeMenu";
import DoomCanvas from "../../engines/DoomCanvas.jsx";

export default function GameScreen({
  selectedGame,
  onSelect,
  onStart,
  isGameActive,
  getPressedControls,
  activeControls,
}) {
  return (
    <div className="robco-console__screen">
      {isGameActive ? (
        selectedGame === "doom" ? (
          <DoomCanvas activeControls={activeControls} />
        ) : (
          <div className="robco-game-engine">
            <p>ROBCO GAME SYSTEM</p>
            <p>ENGINE NOT AVAILABLE</p>
          </div>
        )
      ) : (
        <ArcadeMenu
          selectedGame={selectedGame}
          onSelect={onSelect}
          onStart={onStart}
          isGameActive={isGameActive}
          getPressedControls={getPressedControls}
        />
      )}
    </div>
  );
}
