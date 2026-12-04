
import "./gameScreen.css";
import ArcadeMenu from "../ArcadeMenu/ArcadeMenu";

export default function GameScreen({
  selectedGame,
  onSelect,
  onStart,
  isGameActive,
  getPressedControls,
}) {

  return (
  <div className="robco-console__screen">
    {isGameActive ? (
      <div className="robco-game-engine">
        <p>ROBCO GAME SYSTEM</p>
        <p>ENGINE INITIALIZING...</p>
      </div>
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
 /* return (
    <div className="robco-console__screen">
      <ArcadeMenu
        selectedGame={selectedGame}
        onSelect={onSelect}
        onStart={onStart}
        isGameActive={isGameActive}
        getPressedControls={getPressedControls}
      />
    </div>
  );*/
}
