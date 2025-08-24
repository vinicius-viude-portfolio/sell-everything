namespace VendeTudo.Api.Context;

public class Product
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string PickupMethod { get; set; } = "A Retirar";
    public string Status { get; set; } = "Disponível";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<ProductImage> Images { get; set; } = new List<ProductImage>();
}
