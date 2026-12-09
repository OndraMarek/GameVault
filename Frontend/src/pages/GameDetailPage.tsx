import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';

export interface GameDetailDto {
  id: string;
  igdbId?: number | null;
  title: string;
  platformNames: string[];
  ownershipType: string;
  completionStatus: string;
  rating?: number | null;
  notes?: string | null;
  addedAt: string;
  coverImageUrl?: string;
  description?: string;
  releaseDate?: string;
  genres?: string[];
  developers?: string[];
}

function GameDetailPage() {
  const { id } = useParams();
  const [game, setGame] = useState<GameDetailDto | null>(null);

  useEffect(() => {
    const fetchGame = async () => {
      try {
        const response = await fetch(
          `https://localhost:7154/api/mygames/${id}`,
        );

        if (response.ok) {
          const data = await response.json();
          setGame(data);
        }
      } catch (error) {
        console.error('Failed to connect to backend:', error);
      }
    };

    fetchGame();
  }, [id]);

  if (!game) return <div>Loading game details...</div>;

  return (
    <div>
      <div
        className="relative text-black text-3xl text-center p-50 bg-cover bg-center min-h-[400px] flex flex-col justify-center"
        style={{ backgroundImage: `url(${game.coverImageUrl})` }}
      >
        <Link
          to={`/`}
          className="absolute top-4 left-4 bg-blue-600 hover:bg-blue-500 text-white rounded px-4 py-2 transition-colors"
        >
          Home
        </Link>
        <h1 className="text-5xl font-bold text-white text-shadow-lg/30">
          {game.title}
        </h1>
      </div>
      <div>
        <p>{game.platformNames.join(', ')}</p>
        <p>{game.ownershipType}</p>
        <p>{game.completionStatus}</p>
        {game.rating != null && <p>Rating: {game.rating}/10</p>}
        {game.notes && <p>Notes: {game.notes}</p>}
        <p>Added: {new Date(game.addedAt).toLocaleDateString()}</p>
        <p>{game.description}</p>
        <p>{game.releaseDate}</p>
        <p>{game.genres ? game.genres.join(', ') : ''}</p>
        <p>{game.developers ? game.developers.join(', ') : ''}</p>
      </div>
    </div>
  );
}

export default GameDetailPage;
