using Microsoft.AspNetCore.Mvc;
using StudentGradebookLibrary.Managers;
using StudentGradebookLibrary.Models;

namespace StudentGradebookAPI.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class CourseInstanceController : ControllerBase
    {
        private readonly ICourseInstanceManager _CourseInstanceManager;

        private readonly ILogger<CourseInstanceController> _logger;

        public CourseInstanceController(ICourseInstanceManager CourseInstanceManager, ILogger<CourseInstanceController> logger)
        {
            _logger = logger;
            _CourseInstanceManager = CourseInstanceManager;
        }

        [HttpGet]
        public ActionResult<List<CourseInstance>> Get()
        {
            try
            {
                _logger.LogInformation("Fetching all CourseInstances");

                var CourseInstances = _CourseInstanceManager.GetAll();
                return Ok(CourseInstances);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while fetching CourseInstances");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("{id:guid}")]
        public ActionResult<ICourseInstance> GetById(Guid id)
        {
            try
            {
                _logger.LogInformation("Fetching CourseInstance with ID: {id}", id);

                ICourseInstance CourseInstance = _CourseInstanceManager.Get(id);

                if (CourseInstance == null)
                {
                    return NotFound("CourseInstance not found.");
                }

                return Ok(CourseInstance);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while fetching CourseInstance with ID: {id}");
                return StatusCode(500, "Internal server error");
            }
        }

        // Creates a new CourseInstance from the request body
        [HttpPost]
        public ActionResult<ICourseInstance> Post([FromBody] CourseInstance newCourseInstance)
        {
            try
            {
                _logger.LogInformation("Creating a new CourseInstance");

                // Checks that the required info was sent
                if (newCourseInstance.CourseID == Guid.Empty ||
                    newCourseInstance.CourseTerm == null ||
                    newCourseInstance.CourseYear <= 0)
                {
                    return BadRequest("Invalid CourseInstance data.");
                }

                // Saves the CourseInstance
                _CourseInstanceManager.Create(newCourseInstance);

                // Returns 201 Created with a link to GET the new CourseInstance
                return CreatedAtAction(nameof(GetById), new { id = newCourseInstance.CourseInstanceId }, newCourseInstance);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while creating a new CourseInstance");
                return StatusCode(500, "Internal server error");
            }

        }

        [HttpPut]
        public IActionResult UpdateCourseInstance([FromBody] CourseInstance updatedCourseInstance)
        {
            try
            {
                _logger.LogInformation("Updating CourseInstance with ID: {id}", updatedCourseInstance.CourseInstanceId);

                ICourseInstance CourseInstance = _CourseInstanceManager.Get(updatedCourseInstance.CourseInstanceId);

                if (CourseInstance == null)
                {
                    return NotFound("CourseInstance not found.");
                }

                // Updates the CourseInstances information
                CourseInstance.CourseID = updatedCourseInstance.CourseID;
                CourseInstance.CourseTerm = updatedCourseInstance.CourseTerm;
                CourseInstance.CourseYear = updatedCourseInstance.CourseYear;

                // Saves the updated CourseInstance 
                _CourseInstanceManager.Update(CourseInstance);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while updating CourseInstance with ID: {updatedCourseInstance.CourseInstanceId}");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpDelete("{id:guid}")]
        public IActionResult DeleteCourseInstance(Guid id)
        {
            try
            {
                _logger.LogInformation("Deleting CourseInstance with ID: {id}", id);

                // Finds the CourseInstance with their ID 
                ICourseInstance CourseInstance = _CourseInstanceManager.Get(id);

                // Checks if they exist 
                if (CourseInstance == null)
                {
                    return NotFound("CourseInstance not found.");
                }

                // Deletes the CourseInstance 
                _CourseInstanceManager.Delete(id);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while deleting CourseInstance with ID: {id}");
                return StatusCode(500, "Internal server error");
            }
        }
    }
}