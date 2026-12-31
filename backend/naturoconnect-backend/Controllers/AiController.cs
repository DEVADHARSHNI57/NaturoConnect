using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NaturoConnect.API.Models.AI;
using NaturoConnect.Application.Services;

namespace NaturoConnect.API.Controllers;

[ApiController]
[Route("api/ai")]
[Authorize]
public sealed class AiController : ControllerBase
{
    private const string OutOfScopeResponse = "I can only help with naturopathy-related questions and naturopathy hospital information in India. I can't provide medical advice.";
    private readonly IAiService _aiService;

    public AiController(IAiService aiService)
    {
        _aiService = aiService;
    }

    [HttpPost("chat")]
    [Produces("text/plain")]
    public async Task Chat([FromBody] AiChatRequest request, CancellationToken cancellationToken)
    {
        Response.ContentType = "text/plain; charset=utf-8";
        Response.Headers.CacheControl = "no-cache, no-transform";
        Response.Headers.Append("X-Accel-Buffering", "no");

        if (!await _aiService.IsInScopeAsync(request.Message, cancellationToken))
        {
            await Response.WriteAsync(OutOfScopeResponse, cancellationToken);
            await Response.Body.FlushAsync(cancellationToken);
            return;
        }

        await foreach (var chunk in _aiService.GenerateResponseStreamAsync(request.Message, cancellationToken))
        {
            await Response.WriteAsync(chunk, cancellationToken);
            await Response.Body.FlushAsync(cancellationToken);
        }
    }
}
