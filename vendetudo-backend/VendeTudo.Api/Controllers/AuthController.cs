using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;

namespace VendeTudo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IConfiguration _cfg;
    public AuthController(IConfiguration cfg) { _cfg = cfg; }

    public record LoginRequest(string Email, string Password);
    public record LoginResponse(string Token);

    [HttpPost("login")]
    public ActionResult<LoginResponse> Login([FromBody] LoginRequest req)
    {
        // MVP: validação simples via appsettings (substitua por Identity depois, se quiser)
        var adminEmail = _cfg["Admin:Email"] ?? "admin@vendetudo";
        var adminPass = _cfg["Admin:Password"] ?? "changeme";

        if (!string.Equals(req.Email, adminEmail, StringComparison.OrdinalIgnoreCase) || req.Password != adminPass)
            return Unauthorized("Credenciais inválidas");

        var jwt = _cfg.GetSection("Jwt");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, req.Email),
            new(ClaimTypes.Name, "Admin"),
            new(ClaimTypes.Role, "admin")
        };

        var token = new JwtSecurityToken(
            issuer: jwt["Issuer"],
            audience: jwt["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(12),
            signingCredentials: creds
        );

        var tokenString = new JwtSecurityTokenHandler().WriteToken(token);
        return Ok(new LoginResponse(tokenString));
    }
}
