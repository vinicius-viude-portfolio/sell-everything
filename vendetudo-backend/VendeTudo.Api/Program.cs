using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Minio;
using VendeTudo.Api.Context;
using VendeTudo.Api.Services;
using VendeTudo.Api.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
builder.Services.AddHostedService<MigrationHostedService>();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "VendeTudo API", Version = "v1" });

    // Configura��o para Bearer
    var securityScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Digite: Bearer {seu token JWT}"
    };

    c.AddSecurityDefinition("Bearer", securityScheme);

    var securityRequirement = new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    };

    c.AddSecurityRequirement(securityRequirement);
});


builder.Services.AddCors(o =>
{
    o.AddDefaultPolicy(p => p
        .AllowAnyMethod()
        .AllowAnyHeader()
        .AllowCredentials()
        .SetIsOriginAllowed(_ => true));
});

builder.Services.AddDbContext<AppDb>(opts =>
{
    var cs = builder.Configuration.GetConnectionString("Default");
    opts.UseNpgsql(cs);
});

var jwt = builder.Configuration.GetSection("Jwt");
var key = new SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(jwt["Key"]!));
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opts =>
    {
        opts.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwt["Issuer"],
            ValidAudience = jwt["Audience"],
            IssuerSigningKey = key
        };
    });

builder.Services.AddSingleton<IMinioClient>(_ =>
{
    var m = builder.Configuration.GetSection("Minio");
    return new MinioClient()
        .WithEndpoint(m["Endpoint"]!)
        .WithCredentials(m["AccessKey"]!, m["SecretKey"]!)
        .WithSSL(m.GetValue<bool>("UseSSL"))
        .Build();
});

var app = builder.Build();

app.UseCors();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapGet("/", () => Results.Ok(new { ok = true, name = "VendeTudo.Api" }));
app.MapGet("/healthz", () => Results.Ok("OK"));



// ...
var minio = app.Services.GetRequiredService<IMinioClient>();
var bucket = app.Configuration["Minio:Bucket"] ?? "images";
await minio.EnsureBucketWithPublicReadAsync(bucket);

app.Run();
