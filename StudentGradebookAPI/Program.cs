using Serilog;
using StudentGradebookLibrary.Repos;
using StudentGradebookLibrary.Managers;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

//Added over break
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins("http://127.0.0.1:62423")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Singleton because the managers can be reused by all the different controller
builder.Services.AddSingleton<IRepo, JsonRepo>();
builder.Services.AddSingleton<ICourseInstanceManager, CourseInstanceManager>();
builder.Services.AddSingleton<ICourseManager, CourseManager>(provider => new CourseManager(provider.GetRequiredService<IRepo>()));
builder.Services.AddSingleton<IStudentManager, StudentManager>();
builder.Services.AddSingleton<IStudentCourseInstanceManager, StudentCourseInstanceManager>();

// NSwag: OpenAPI document + swagger UI
builder.Services.AddOpenApiDocument(config =>
{
    config.Title = "Student Gradebook API";
    config.Version = "v1";
});

// Serilog config 
builder.Services.AddSerilog((services, loggerConfiguration) => loggerConfiguration
    .MinimumLevel.Information()
    .MinimumLevel.Override("Microsoft.AspNetCore", Serilog.Events.LogEventLevel.Warning)
    .Enrich.FromLogContext()
    .WriteTo.Console()
    .WriteTo.File(
        Path.Combine(builder.Environment.ContentRootPath, "Logs", "log-.txt"),
        rollingInterval: RollingInterval.Day,
        retainedFileCountLimit: 7));


var app = builder.Build();

// Serilog request logging 
app.UseSerilogRequestLogging();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseOpenApi();
    app.UseSwaggerUi();
}

app.UseHttpsRedirection();

//Also added over break
app.UseCors("AllowAngular");

app.UseAuthorization();

app.MapControllers();

// Log application start
app.Logger.LogInformation("Starting Student Gradebook API...");

app.Run();
