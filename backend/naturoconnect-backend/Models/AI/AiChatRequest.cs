using System.ComponentModel.DataAnnotations;

namespace NaturoConnect.API.Models.AI;

public sealed class AiChatRequest
{
    [Required]
    [StringLength(4000, MinimumLength = 1)]
    public string Message { get; init; } = string.Empty;
}
