using Microsoft.EntityFrameworkCore;
using VendeTudo.Api.Context;

namespace VendeTudo.Api.Infrastructure;

public class MigrationHostedService : IHostedService
{
    private readonly IServiceProvider _services;
    private readonly ILogger<MigrationHostedService> _logger;

    public MigrationHostedService(IServiceProvider services, ILogger<MigrationHostedService> logger)
    {
        _services = services;
        _logger = logger;
    }

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        try
        {
            using var scope = _services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDb>();
            _logger.LogInformation("Aplicando migrations do banco...");
            await db.Database.MigrateAsync(cancellationToken);
            _logger.LogInformation("Migrations aplicadas com sucesso.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao aplicar migrations.");
            throw;
        }
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
