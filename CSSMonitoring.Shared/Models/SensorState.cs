namespace CSSMonitoring.Shared.Models
{
    public class SensorState
    {
        public string ClientId { get; set; } = string.Empty;

        public double Temperature { get; set; }

        public double Humidity { get; set; }

        public bool HasPower { get; set; }

        public DateTime LastUpdateUtc { get; set; }
    }
}
