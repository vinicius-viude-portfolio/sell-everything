using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VendeTudo.Api;
using VendeTudo.Api.Context;
using VendeTudo.Api.Dtos;

namespace VendeTudo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly AppDb _db;
    public ProductsController(AppDb db) { _db = db; }

    // GET /api/products
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProductDto>>> GetAll()
    {
        var list = await _db.Products
            .Include(p => p.Images)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new ProductDto(
                p.Id, p.Name, p.Description, p.Price, p.PickupMethod, p.Status, p.CreatedAt,
                p.Images.Select(i => i.Url).ToArray()
            ))
            .ToListAsync();

        return Ok(list);
    }

    // POST /api/products (auth)
    [HttpPost]
    [Authorize]
    public async Task<ActionResult<ProductDto>> Create([FromBody] ProductCreateUpdateDto dto)
    {
        var p = new Product
        {
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            PickupMethod = dto.PickupMethod,
            Status = dto.Status,
            CreatedAt = DateTime.UtcNow,
            Images = dto.Images.Select(u => new ProductImage { Url = u }).ToList()
        };
        _db.Products.Add(p);
        await _db.SaveChangesAsync();

        var result = new ProductDto(p.Id, p.Name, p.Description, p.Price, p.PickupMethod, p.Status, p.CreatedAt, p.Images.Select(i => i.Url).ToArray());
        return CreatedAtAction(nameof(GetById), new { id = p.Id }, result);
    }

    // GET /api/products/{id}
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ProductDto>> GetById(Guid id)
    {
        var p = await _db.Products.Include(x => x.Images).FirstOrDefaultAsync(x => x.Id == id);
        if (p == null) return NotFound();

        return new ProductDto(p.Id, p.Name, p.Description, p.Price, p.PickupMethod, p.Status, p.CreatedAt, p.Images.Select(i => i.Url).ToArray());
    }

    // PUT /api/products/{id} (auth)
    [HttpPut("{id:guid}")]
    [Authorize]
    public async Task<ActionResult<ProductDto>> Update(Guid id, [FromBody] ProductCreateUpdateDto dto)
    {
        var p = await _db.Products.Include(x => x.Images).FirstOrDefaultAsync(x => x.Id == id);
        if (p == null) return NotFound();

        p.Name = dto.Name;
        p.Description = dto.Description;
        p.Price = dto.Price;
        p.PickupMethod = dto.PickupMethod;
        p.Status = dto.Status;

        // Substitui completamente a lista de imagens pelo payload recebido
        //_db.ProductImages.RemoveRange(p.Images);
        //p.Images = dto.Images.Select(u => new ProductImage { Url = u, ProductId = p.Id }).ToList();

        await _db.SaveChangesAsync();

        var result = new ProductDto(p.Id, p.Name, p.Description, p.Price, p.PickupMethod, p.Status, p.CreatedAt, p.Images.Select(i => i.Url).ToArray());
        return Ok(result);
    }

    // DELETE /api/products/{id} (auth)
    [HttpDelete("{id:guid}")]
    [Authorize]
    public async Task<IActionResult> Delete(Guid id)
    {
        var p = await _db.Products.FirstOrDefaultAsync(x => x.Id == id);
        if (p == null) return NotFound();

        _db.Products.Remove(p);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
