import type { GameDetail } from '../pages/Home';

interface GameCardProps {
  game: GameDetail;
  onCoverUpdated: (id: string, newCoverUrl: string) => void;
  onGameDeleted: (id: string) => void;
  onEditRequest: (game: GameDetail) => void;
}

function GameCard({ game, onGameDeleted, onEditRequest }: GameCardProps) {
  const handleDelete = async () => {
    try {
      const response = await fetch(
        `https://localhost:7154/api/mygames/${game.id}`,
        {
          method: 'DELETE',
        },
      );

      if (response.ok) {
        onGameDeleted(game.id);
      }
    } catch (error) {
      console.error('Failed to connect to backend:', error);
    }
  };

  return (
    <div className="group relative w-full aspect-[2/3] rounded-lg shadow-md overflow-hidden bg-cyan-800">
      {game.coverImageUrl ? (
        <img
          src={game.coverImageUrl}
          className="absolute inset-0 w-full h-full object-cover transition-all 
                    duration-300 group-hover:blur-sm group-hover:brightness-50"
          alt={game.title}
        />
      ) : (
        <img
          src={
            'https://media.rawg.io/media/games/b4e/b4e4c73d5aa4ec66bbf75375c4847a2b.jpg'
          }
          className="absolute inset-0 w-full h-full object-cover transition-all
                     duration-300 group-hover:blur-sm group-hover:brightness-50"
          alt={game.title}
        />
      )}

      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity
             duration-300 text-white p-4 flex flex-col items-center justify-center text-center"
      >
        <h3 className="font-bold text-lg">{game.title}</h3>

        <p>{game.platformNames.join(', ')}</p>
        <p>{game.completionStatus}</p>

        <button
          onClick={() => onEditRequest(game)}
          className="mt-4 bg-yellow-600 hover:bg-yellow-500 text-white rounded px-4 py-2 transition-colors"
        >
          Edit
        </button>

        <button
          onClick={handleDelete}
          className="mt-4 bg-red-600 hover:bg-red-500 text-white rounded px-4 py-2 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default GameCard;
