using CSSRMonitoring.Client;

var builder = Host.CreateApplicationBuilder(args);
builder.Services.AddSingleton<MonitoringService>();
builder.Services.AddHostedService<Worker>();

var host = builder.Build();
host.Run();
