using CSSRMonitoring.Server.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace CSSRMonitoring.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MonitoringController : ControllerBase
    {
        #region Private properties

        private readonly ISensorStateRepository _repository;

        #endregion

        #region Constructors

        public MonitoringController(ISensorStateRepository repository)
        {
            _repository = repository;
        }

        #endregion

        #region Public methods

        [HttpGet]
        public IActionResult Get()
        {
            return Ok(_repository.GetAll());
        }

        #endregion
    }
}
