using GameVault.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GameVault.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class IgdbController : ControllerBase
    {
        private readonly IgdbService _igdbService;

        public IgdbController(IgdbService igdbService)
        {
            _igdbService = igdbService;
        }

        [HttpGet("search/{title}")]
        public async Task<IActionResult> SearchByTitle(string title)
        {
            var results = await _igdbService.SearchGamesAsync(title);
            return Ok(results);
        }
    }
}
