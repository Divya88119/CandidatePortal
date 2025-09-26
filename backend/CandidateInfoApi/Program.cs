using Microsoft.EntityFrameworkCore;

var options = new WebApplicationOptions
{
    WebRootPath = "wwwroot"
};

var builder = WebApplication.CreateBuilder(options);

// Add services to the container.
builder.Services.AddControllers();
//builder.Services.AddDbContext<CandidateInfoApi.Models.CandidateDbContext>(options =>
// options.UseSqlite("Data Source=candidates.db"));
// builder.Services.AddDbContext<CandidateInfoApi.Models.ApplicationDbContext>(options =>
// options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));
// builder.Services.AddDbContext<CandidateInfoApi.Models.ApplicationDbContext>(options =>
// options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
   
   builder.Services.AddDbContext<CandidateInfoApi.Models.ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));
    builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.Preserve;
    });

/*builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});*/
builder.Services.AddCors(options =>
{
  options.AddPolicy("FrontendCors", policy =>
    policy.WithOrigins("http://localhost:3000")   // your React app
          .AllowAnyHeader()                       // allow Content-Type, Accept, etc.
          .AllowAnyMethod()                       // allow PUT, POST, DELETE…
          .AllowCredentials()                     // allow cookies / Auth headers
  );
});


builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();



//builder.WebHost.UseWebRoot("wwwroot");

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseCors();
app.UseCors("FrontendCors");

app.UseHttpsRedirection();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
{
    var forecast =  Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast")
.WithOpenApi();

app.MapControllers();
app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}
