using Microsoft.EntityFrameworkCore;

namespace VendeTudo.Api.Context;

public class AppDb : DbContext
{
    public AppDb(DbContextOptions<AppDb> options) : base(options)
    {

    }
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<Product>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired().HasMaxLength(200);
            e.Property(x => x.Status).IsRequired().HasMaxLength(20);
            e.HasMany(x => x.Images).WithOne(i => i.Product!).HasForeignKey(i => i.ProductId).OnDelete(DeleteBehavior.Cascade);
        });

        mb.Entity<ProductImage>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Url).IsRequired();
        });
    }
}