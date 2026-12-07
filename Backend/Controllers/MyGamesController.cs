using GameVault.Data;
using GameVault.DTOs;
using GameVault.Models;
using GameVault.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GameVault.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MyGamesController : ControllerBase
    {
        private readonly GameVaultContext _db;
        private readonly IgdbService _igdbService;

        public MyGamesController(GameVaultContext db, IgdbService igdbService)
        {
            _db = db;
            _igdbService = igdbService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? platform, [FromQuery] string? sortBy)
        {
            IQueryable<OwnedGame> query = _db.Games;

            if (!string.IsNullOrEmpty(platform) && platform != "All")
            {
                if (Enum.TryParse<GamingPlatform>(platform, out var requestedPlatform))
                {
                    query = query.Where(g => g.Platforms.Contains(requestedPlatform));
                }
            }

            if (!string.IsNullOrEmpty(sortBy))
            {
                if (sortBy == "TitleASC") query = query.OrderBy(g => g.Title);
                else if (sortBy == "TitleDESC") query = query.OrderByDescending(g => g.Title);
            }

            var gamesInMemory = await query.ToListAsync();

            var gamesDto = gamesInMemory.Select(game => new GameDetailDto(
                game.Id, game.IgdbId, game.Title, game.Platforms.Select(p => p.ToString()).ToList(),
                game.HasPlayed, game.CoverImageUrl, game.Description, game.ReleaseDate, game.Genres, game.Developers)).ToList();

            return Ok(gamesDto);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var game = await _db.Games.FirstOrDefaultAsync(g => g.Id == id);
            if (game == null) return NotFound();

            if (string.IsNullOrEmpty(game.Description))
            {
                var match = await _igdbService.SearchBestMatchAsync(game.Title);
                if (match != null)
                {
                    game.IgdbId = match.Id;
                    if (string.IsNullOrEmpty(game.CoverImageUrl))
                    {
                        game.CoverImageUrl = match.CoverImageUrl;
                    }

                    game.Description = match.Description;
                    game.ReleaseDate = match.ReleaseDate;
                    game.Genres = match.Genres;
                    game.Developers = match.Developers;

                    await _db.SaveChangesAsync();
                }
            }

            var dto = new GameDetailDto(
                game.Id, game.IgdbId, game.Title, game.Platforms.Select(p => p.ToString()).ToList(),
                game.HasPlayed, game.CoverImageUrl, game.Description, game.ReleaseDate, game.Genres, game.Developers);

            return Ok(dto);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateGameDto dto)
        {
            string? coverUrl = dto.CoverImageUrl;
            string? description = null;
            string? releaseDate = null;
            List<string> genres = [];
            List<string> developers = [];

            var match = dto.IgdbId.HasValue
                ? await _igdbService.GetGameByIdAsync(dto.IgdbId.Value)
                : await _igdbService.SearchBestMatchAsync(dto.Title);
            if (match != null)
            {
                if (string.IsNullOrWhiteSpace(coverUrl))
                {
                    coverUrl = match.CoverImageUrl;
                }

                description = match.Description;
                releaseDate = match.ReleaseDate;
                genres = match.Genres;
                developers = match.Developers;
            }

            OwnedGame newGame = new()
            {
                Id = Guid.NewGuid(),
                IgdbId = match?.Id ?? dto.IgdbId,
                Title = dto.Title,
                Platforms = dto.Platforms,
                HasPlayed = dto.HasPlayed,
                CoverImageUrl = coverUrl,
                Description = description,
                ReleaseDate = releaseDate,
                Genres = genres,
                Developers = developers
            };

            _db.Games.Add(newGame);
            await _db.SaveChangesAsync();

            var responseDto = new GameDetailDto(
                newGame.Id, newGame.IgdbId, newGame.Title, newGame.Platforms.Select(p => p.ToString()).ToList(),
                newGame.HasPlayed, newGame.CoverImageUrl, newGame.Description, newGame.ReleaseDate, newGame.Genres, newGame.Developers);

            return Ok(responseDto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(Guid id, [FromBody] UpdateGameDto dto)
        {
            var gameToUpdate = await _db.Games.FirstOrDefaultAsync(g => g.Id == id);
            if (gameToUpdate == null) return NotFound();

            gameToUpdate.IgdbId = dto.IgdbId;
            gameToUpdate.HasPlayed = dto.HasPlayed;
            gameToUpdate.Title = dto.Title;
            gameToUpdate.Platforms = dto.Platforms;
            gameToUpdate.CoverImageUrl = dto.CoverImageUrl;

            await _db.SaveChangesAsync();
            return Ok();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var gameToDelete = await _db.Games.FirstOrDefaultAsync(g => g.Id == id);
            if (gameToDelete == null) return NotFound();

            _db.Games.Remove(gameToDelete);
            await _db.SaveChangesAsync();

            return Ok();
        }
    }
}