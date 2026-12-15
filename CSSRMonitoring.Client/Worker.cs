using CSSMonitoring.Shared.Models;

namespace CSSRMonitoring.Client
{
    public class Worker : BackgroundService
    {
        #region Private properties

        private readonly ILogger<Worker> _logger;
        private readonly MonitoringService _monitoringService;
        private readonly string _clientId = $"Sensor-{Random.Shared.Next(1000, 9999)}";

        #endregion

        #region Constructors

        public Worker(ILogger<Worker> logger, MonitoringService monitoringService)
        {
            _logger = logger;
            _monitoringService = monitoringService;
        }

        #endregion

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            await _monitoringService.StartAsync(stoppingToken);

            // Periodically send sensor data to the server
            while (!stoppingToken.IsCancellationRequested)
            {
                var sensorState = ReadSensorData();

                await _monitoringService.ReportSensorDataAsync(sensorState, stoppingToken);

                _logger.LogInformation("Sent update for {ClientId}: Temp={Temperature}, Humidity={Humidity}", sensorState.ClientId, sensorState.Temperature, sensorState.Humidity);

                await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
            }
        }

        #region Private methods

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
                Humidity = 40 + Random.Shared.NextDouble() * 29,
                HasPower = true,
                LastUpdateUtc = DateTime.UtcNow
            };
        }

        #endregion
    }
}
