namespace NaturoConnect.Application.Services;

public interface IAiService
{
    Task<bool> IsInScopeAsync(string prompt, CancellationToken cancellationToken = default);

    IAsyncEnumerable<string> GenerateResponseStreamAsync(
        string prompt,
        CancellationToken cancellationToken = default);
}
