using CSSRMonitoring.Server.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace CSSRMonitoring.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MonitoringController : ControllerBase
    {
        private readonly ISensorStateRepository _repository;

        public MonitoringController(ISensorStateRepository repository)
        {
            _repository = repository;
        }

        [HttpGet]
        public IActionResult Get()
        {
            return Ok(_repository.GetAll());
        }
    }
}
