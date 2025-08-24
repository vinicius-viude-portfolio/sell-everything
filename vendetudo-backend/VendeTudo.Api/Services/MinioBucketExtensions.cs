using Minio;
using Minio.DataModel.Args;

namespace VendeTudo.Api.Services;

public static class MinioBucketExtensions
{
    public static async Task EnsureBucketWithPublicReadAsync(this IMinioClient minio, string bucketName, CancellationToken ct = default)
    {
        // Cria bucket se não existir
        var exists = await minio.BucketExistsAsync(new BucketExistsArgs().WithBucket(bucketName), ct);
        if (!exists)
        {
            await minio.MakeBucketAsync(new MakeBucketArgs().WithBucket(bucketName), ct);
        }

        // Define política de leitura pública (compatível com MinIO)
        var policyJson = $@"{{
  ""Version"": ""2012-10-17"",
  ""Statement"": [
    {{
      ""Effect"": ""Allow"",
      ""Principal"": {{""AWS"": [""*""]}},
      ""Action"": [""s3:GetBucketLocation"", ""s3:ListBucket""],
      ""Resource"": [""arn:aws:s3:::{bucketName}""]
    }},
    {{
      ""Effect"": ""Allow"",
      ""Principal"": {{""AWS"": [""*""]}},
      ""Action"": [""s3:GetObject""],
      ""Resource"": [""arn:aws:s3:::{bucketName}/*""]
    }}
  ]
}}";

        await minio.SetPolicyAsync(new SetPolicyArgs()
            .WithBucket(bucketName)
            .WithPolicy(policyJson), ct);
    }
}
