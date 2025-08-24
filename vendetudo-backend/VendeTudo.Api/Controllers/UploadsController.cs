using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Minio;
using Minio.DataModel.Args;
using VendeTudo.Api.Dtos;

namespace VendeTudo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UploadsController : ControllerBase
{
    private readonly IMinioClient _minio;
    private readonly IConfiguration _cfg;

    public UploadsController(IMinioClient minio, IConfiguration cfg)
    {
        _minio = minio;
        _cfg = cfg;
    }


// ...

[HttpPost("presign")]
public async Task<ActionResult<PresignResponse>> Presign([FromBody] PresignRequest req, CancellationToken ct)
{
    var bucket     = _cfg["Minio:Bucket"] ?? "images";
    var accessKey  = _cfg["Minio:AccessKey"]!;
    var secretKey  = _cfg["Minio:SecretKey"]!;
    var publicBase = _cfg["Minio:PublicBaseUrl"]; // ex.: https://files.reciclaesg.com.br
    if (string.IsNullOrWhiteSpace(publicBase)) return Problem("Minio:PublicBaseUrl não configurado");

    var publicUri = new Uri(publicBase);
    var publicEndpoint = publicUri.IsDefaultPort
        ? publicUri.Host
        : $"{publicUri.Host}:{publicUri.Port}";
    var useSsl = publicUri.Scheme.Equals("https", StringComparison.OrdinalIgnoreCase);

    // cliente apenas para ASSINAR com o host público
    var presignClient = new MinioClient()
        .WithEndpoint(publicEndpoint)
        .WithCredentials(accessKey, secretKey)
        .WithSSL(useSsl)
        .Build();

    var uploads = new List<PresignUpload>();

    foreach (var f in req.Files)
    {
        var safeName = Path.GetFileName(f.FileName);
        var key = $"{DateTime.UtcNow:yyyy/MM}/{Guid.NewGuid():N}-{safeName}";

        // PUT presign usando o host público
        var putUrl = await presignClient.PresignedPutObjectAsync(
            new PresignedPutObjectArgs()
                .WithBucket(bucket)
                .WithObject(key)
                .WithExpiry(600) // 10 min
        );

        // URL pública (GET) — path-style
        var publicUrl = $"{publicBase.TrimEnd('/')}/{bucket}/{Uri.EscapeDataString(key)}";

        uploads.Add(new PresignUpload(f.FileName, putUrl, key, publicUrl));
    }

    return Ok(new PresignResponse(uploads));
}

}
