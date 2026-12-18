using GameVault.Auth;
using GameVault.Data;
using GameVault.DTOs;
using GameVault.Models;
using GameVault.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GameVault.Controllers
{
    [ApiController]
    [Authorize]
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
        public async Task<IActionResult> GetAll(
            [FromQuery] string? search,
            [FromQuery] string? platform,
            [FromQuery] string? status,
            [FromQuery] string? ownership,
            [FromQuery] string? sortBy)
        {
            var userId = User.GetUserId();
            var gamesDto = await GameQueryHelper.QueryUserGamesAsync(
                _db, userId, search, platform, status, ownership, sortBy);

            return Ok(gamesDto);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateGameDto dto)
        {
            var userId = User.GetUserId();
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
                UserId = userId,
                IgdbId = match?.Id ?? dto.IgdbId,
                Title = dto.Title,
                Platforms = dto.Platforms,
                OwnershipType = dto.OwnershipType,
                CompletionStatus = dto.CompletionStatus,
                Rating = dto.Rating,
                Notes = dto.Notes,
                AddedAt = DateTime.UtcNow,
                CoverImageUrl = coverUrl,
                Description = description,
                ReleaseDate = releaseDate,
                Genres = genres,
                Developers = developers
            };

            _db.Games.Add(newGame);
            await _db.SaveChangesAsync();

            return Ok(GameQueryHelper.MapToDto(newGame));
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(Guid id, [FromBody] UpdateGameDto dto)
        {
            var userId = User.GetUserId();
            var gameToUpdate = await _db.Games.FirstOrDefaultAsync(g => g.Id == id && g.UserId == userId);
            if (gameToUpdate == null) return NotFound();

            gameToUpdate.IgdbId = dto.IgdbId;
            gameToUpdate.Title = dto.Title;
            gameToUpdate.Platforms = dto.Platforms;
            gameToUpdate.OwnershipType = dto.OwnershipType;
            gameToUpdate.CompletionStatus = dto.CompletionStatus;
            gameToUpdate.Rating = dto.Rating;
            gameToUpdate.Notes = dto.Notes;
            gameToUpdate.CoverImageUrl = dto.CoverImageUrl;

            await _db.SaveChangesAsync();
            return Ok();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var userId = User.GetUserId();
            var gameToDelete = await _db.Games.FirstOrDefaultAsync(g => g.Id == id && g.UserId == userId);
            if (gameToDelete == null) return NotFound();

            _db.Games.Remove(gameToDelete);
            await _db.SaveChangesAsync();

            return Ok();
        }
    }
}
