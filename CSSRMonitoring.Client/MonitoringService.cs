using System.Collections.Concurrent;
using CSSMonitoring.Shared.Models;
using Microsoft.AspNetCore.SignalR.Client;

namespace CSSRMonitoring.Client
{
    public sealed class MonitoringService : IAsyncDisposable
    {
        #region Private properties

        private readonly ILogger<MonitoringService> _logger;
        private readonly HubConnection _connection;
        private readonly ConcurrentDictionary<string, SensorState> _currentState = new();

        #endregion

        #region Constructors

        public MonitoringService(ILogger<MonitoringService> logger)
        {
            _logger = logger;
            _connection = new HubConnectionBuilder()
                .WithUrl("https://localhost:7050/monitoringHub")
                .WithAutomaticReconnect()
                .Build();

            _connection.On<SensorState[]>("CurrentState", HandleCurrentState);
            _connection.On<SensorState>("SensorUpdated", HandleSensorUpdated);
            _connection.On<SensorState>("UpdateAccepted", HandleUpdateAccepted);
        }

        #endregion

        #region Public methods and properties

        public IReadOnlyCollection<SensorState> CurrentState
        {
            get
            {
                return _currentState.Values.ToArray();
            }
        }

        public Task StartAsync(CancellationToken cancellationToken = default)
        {
            return _connection.StartAsync(cancellationToken);
        }

        public Task ReportSensorDataAsync(SensorState state, CancellationToken cancellationToken = default)
        {
            _logger.LogInformation("Reporting sensor data for {ClientId}: Temp={Temperature}, Humidity={Humidity}", state.ClientId, state.Temperature, state.Humidity);

            return _connection.SendAsync("ReportSensorData", state, cancellationToken);
        }

        public ValueTask DisposeAsync()
        {
            return _connection.DisposeAsync();
        }

        #endregion

        #region Private methods

        private Task HandleCurrentState(SensorState[] states)
        {
            foreach (var state in states)
                Track(state);

            _logger.LogInformation("Received current state for {SensorCount} sensors", states.Length);
            return Task.CompletedTask;
        }

        private Task HandleSensorUpdated(SensorState state)
        {
            Track(state);
            _logger.LogInformation("Received update for {ClientId}: Temp={Temperature}, Humidity={Humidity}", state.ClientId, state.Temperature, state.Humidity);
            return Task.CompletedTask;
        }

        private Task HandleUpdateAccepted(SensorState state)
        {
            Track(state);
            _logger.LogInformation("Update accepted for {ClientId}: Temp={Temperature}, Humidity={Humidity}", state.ClientId, state.Temperature, state.Humidity);
            return Task.CompletedTask;
        }

        private void Track(SensorState state)
        {
            _currentState[state.ClientId] = state;
        }

        #endregion
    }
}
