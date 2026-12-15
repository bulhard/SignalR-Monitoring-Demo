using CSSMonitoring.Shared.Models;
using CSSRMonitoring.Server.Repositories;
using Microsoft.AspNetCore.SignalR;

namespace CSSRMonitoring.Server.Hubs
{
    public class MonitoringHub : Hub
    {
        #region Private properties

        private readonly ISensorStateRepository _repository;
        private readonly ILogger<MonitoringHub> _logger;

        #endregion

        #region Constructors

        public MonitoringHub(ISensorStateRepository repository, ILogger<MonitoringHub> logger)
        {
            _repository = repository;
            _logger = logger;
        }

        #endregion

        #region Public methods

        public override async Task OnConnectedAsync()
        {
            // Send the current state of all sensors to the newly connected client
            await Clients.Caller.SendAsync("CurrentState", _repository.GetAll());

            await base.OnConnectedAsync();
        }

        // Method to handle incoming sensor data from clients
        public async Task ReportSensorData(SensorState state)
        {
            state.LastUpdateUtc = DateTime.UtcNow;

            _logger.LogInformation("Received update from {ClientId}", state.ClientId);

            // Update the sensor state in the repository
            _repository.Update(state);

            // Notify all other clients about the updated sensor state
            await Clients.Others.SendAsync("SensorUpdated", state);

            // Notify the sender that their update was accepted
            await Clients.Caller.SendAsync("UpdateAccepted", state);
        }

        #endregion
    }
}
