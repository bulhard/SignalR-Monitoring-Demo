using CSSRMonitoring.Server.Hubs;
using CSSRMonitoring.Server.Repositories;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddSignalR();

builder.Services.AddSingleton<ISensorStateRepository, SensorStateRepository>();

builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "React",
        policy =>
        {
            policy
                .AllowAnyMethod()
                .AllowAnyHeader()
                .AllowCredentials()
                .SetIsOriginAllowed(_ => true);
        });
});

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("React");

app.MapHub<MonitoringHub>("/monitoringHub");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
