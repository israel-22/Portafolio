
import "./gameScreen.css";
import ArcadeMenu from "../ArcadeMenu/ArcadeMenu";
import DoomCanvas from "../../engines/DoomCanvas.jsx";

export default function GameScreen({
  selectedGame,
  onSelect,
  onStart,
  isGameActive,
  getPressedControls,
  pointerControls,
}) {
  return (
    <div
  className={`robco-console__screen ${
    isGameActive ? "robco-console__screen--game" : ""
  }`}
>
      {isGameActive ? (
        selectedGame === "doom" ? (
          <DoomCanvas pointerControls={pointerControls} />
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
