namespace VendeTudo.Api.Dtos;

public record ProductDto(
    Guid Id,
    string Name,
    string Description,
    decimal Price,
    string PickupMethod,
    string Status,
    DateTime CreatedAt,
    string[] Images
);

public record ProductCreateUpdateDto
{
    public string Name { get; init; } = "";
    public string Description { get; init; } = "";
    public decimal Price { get; init; }
    public string PickupMethod { get; init; } = "";
    public string Status { get; init; } = "available"; // available | reserved
    public string[] Images { get; init; } = Array.Empty<string>();
}
