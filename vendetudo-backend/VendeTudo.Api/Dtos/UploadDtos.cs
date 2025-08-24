namespace VendeTudo.Api.Dtos;

public record PresignRequestFile(string FileName, string ContentType);
public record PresignRequest(List<PresignRequestFile> Files);

public record PresignUpload(string FileName, string Url, string Key, string PublicUrl);
public record PresignResponse(List<PresignUpload> Uploads);
