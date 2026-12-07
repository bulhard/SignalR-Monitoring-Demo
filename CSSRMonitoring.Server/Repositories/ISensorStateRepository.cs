using CSSMonitoring.Shared.Models;

namespace CSSRMonitoring.Server.Repositories
{
    public interface ISensorStateRepository
    {
        IReadOnlyCollection<SensorState> GetAll();

        void Update(SensorState state);
    }
}
