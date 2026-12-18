using GameVault.Auth;
using GameVault.Data;
using GameVault.Services;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

string frontendUrl = builder.Configuration["FrontendUrl"] ?? "http://localhost:5173";
string connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Data Source=gamevault.db";

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });

builder.Services.AddDbContext<GameVaultContext>(options =>
    options.UseSqlite(connectionString));

builder.Services.AddAuthentication("Bearer")
    .AddScheme<AuthenticationSchemeOptions, SessionAuthenticationHandler>("Bearer", null);
builder.Services.AddAuthorization();

builder.Services.AddHttpClient();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policyBuilder =>
    {
        policyBuilder.WithOrigins(frontendUrl)
                     .AllowAnyHeader()
                     .AllowAnyMethod();
    });
});

builder.Services.AddScoped<IgdbService>();
builder.Services.AddScoped<SteamService>();

var app = builder.Build();

app.UseCors("AllowReact");
app.UseAuthentication();
app.UseAuthorization();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<GameVaultContext>();
    db.Database.EnsureCreated();
}

app.MapControllers();

app.Run();
