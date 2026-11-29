using Serilog;
using StudentGradebookLibrary.Repos;
using StudentGradebookLibrary.Managers;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// Singleton because the managers can be reused by all the different controller
builder.Services.AddSingleton<IRepo, JsonRepo>();
builder.Services.AddSingleton<ICourseInstanceManager, CourseInstanceManager>();
builder.Services.AddSingleton<ICourseManager, CourseManager>(provider => new CourseManager(provider.GetRequiredService<IRepo>()));
builder.Services.AddSingleton<IStudentManager, StudentManager>();
builder.Services.AddSingleton<IStudentCourseInstanceManager, StudentCourseInstanceManager>();

// CORS: the Angular dev server (port 62423) is a different origin than this API (port 5002),
// so the browser refuses to let the Angular page read our responses unless we allow that origin.
const string angularDevServerCorsPolicy = "AngularDevServer";
builder.Services.AddCors(options => options.AddPolicy(angularDevServerCorsPolicy, policy => policy
    .WithOrigins("http://127.0.0.1:62423", "http://localhost:62423")
    .AllowAnyHeader()
    .AllowAnyMethod()));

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

// Must run before the controllers so the CORS headers are added to their responses.
app.UseCors(angularDevServerCorsPolicy);

app.UseAuthorization();

app.MapControllers();

// Log application start
app.Logger.LogInformation("Starting Student Gradebook API...");

app.Run();
