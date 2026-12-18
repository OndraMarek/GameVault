using GameVault.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GameVault.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class SearchController : ControllerBase
    {
        private readonly IgdbService _igdbService;

        public SearchController(IgdbService igdbService)
        {
            _igdbService = igdbService;
        }

        [HttpGet("{title}")]
        public async Task<IActionResult> SearchByTitle(string title)
        {
            var results = await _igdbService.SearchGamesAsync(title);
            return Ok(results);
        }
    }
}