using CSSMonitoring.Shared.Models;
using System.Collections.Concurrent;

namespace CSSRMonitoring.Server.Repositories
{
    public class SensorStateRepository : ISensorStateRepository
    {
        private readonly ConcurrentDictionary<string, SensorState> _states = new();

        public IReadOnlyCollection<SensorState> GetAll()
        {
            return _states.Values.ToList();
        }

        public void Update(SensorState state)
        {
            _states[state.ClientId] = state;
        }
    }
}
