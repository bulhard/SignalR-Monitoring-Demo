using CSSMonitoring.Shared.Models;
using System.Collections.Concurrent;

namespace CSSRMonitoring.Server.Repositories
{
    public class SensorStateRepository : ISensorStateRepository
    {
        #region Private properties

        private readonly ConcurrentDictionary<string, SensorState> _states = new();

        #endregion

        #region Public methods

        public IReadOnlyCollection<SensorState> GetAll()
        {
            return _states.Values.ToList();
        }

        public void Update(SensorState state)
        {
            _states[state.ClientId] = state;
        }

        #endregion
    }
}
