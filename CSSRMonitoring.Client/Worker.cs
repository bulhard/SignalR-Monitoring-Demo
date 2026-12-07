using CSSMonitoring.Shared.Models;

namespace CSSRMonitoring.Client
{
    public class Worker(ILogger<Worker> logger, MonitoringService monitoringService) : BackgroundService
    {
        private readonly string _clientId = $"Sensor-{Random.Shared.Next(1000, 9999)}";

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            await monitoringService.StartAsync(stoppingToken);

            // Periodically send sensor data to the server
            while (!stoppingToken.IsCancellationRequested)
            {
                var sensorState = ReadSensorData();

                await monitoringService.ReportSensorDataAsync(sensorState, stoppingToken);

                logger.LogInformation("Sent update for {ClientId}: Temp={Temperature}, Humidity={Humidity}", sensorState.ClientId, sensorState.Temperature, sensorState.Humidity);

                await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
            }
        }

        private SensorState ReadSensorData()
        {
            // In a real application, you would read from actual sensors.
            // Here, we simulate sensor readings with random values.
            return CreateFakeState();
        }

        private SensorState CreateFakeState()
        {
            return new SensorState
            {
                ClientId = _clientId,
                Temperature = 20 + Random.Shared.NextDouble() * 10,
                Humidity = 40 + Random.Shared.NextDouble() * 30,
                HasPower = true,
                LastUpdateUtc = DateTime.UtcNow
            };
        }
    }
}
