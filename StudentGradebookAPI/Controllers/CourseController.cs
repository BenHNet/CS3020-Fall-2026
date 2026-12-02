using Microsoft.AspNetCore.Mvc;
using StudentGradebookLibrary.Managers;
using StudentGradebookLibrary.Models;

namespace StudentGradebookAPI.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class CourseController : ControllerBase
    {
        private readonly ICourseManager _CourseManager;

        private readonly ILogger<CourseController> _logger;

        public CourseController(ICourseManager CourseManager, ILogger<CourseController> logger)
        {
            _logger = logger;
            _CourseManager = CourseManager;
        }

        [HttpGet]
        public ActionResult<List<Course>> Get()
        {
            try
            {
                _logger.LogInformation("Fetching all Courses");

                var Courses = _CourseManager.GetAll();
                return Ok(Courses);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while fetching Courses");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("{id:guid}")]
        public ActionResult<ICourse> GetById(Guid id)
        {
            try
            {
                _logger.LogInformation("Fetching Course with ID: {id}", id);

                ICourse Course = _CourseManager.Get(id);

                if (Course == null)
                {
                    return NotFound("Course not found.");
                }

                return Ok(Course);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while fetching Course with ID: {id}");
                return StatusCode(500, "Internal server error");
            }
        }

        // Creates a new Course from the request body
        [HttpPost]
        public ActionResult<ICourse> Post([FromBody] Course newCourse)
        {
            try
            {
                _logger.LogInformation("Creating a new Course");

                // Checks that the required info was sent
                if (string.IsNullOrWhiteSpace(newCourse.CourseName) ||
                    string.IsNullOrWhiteSpace(newCourse.Description))
                {
                    return BadRequest("CourseName and Description are required.");
                }

                // Saves the Course
                _CourseManager.Create(newCourse);

                // Returns 201 Created with a link to GET the new Course
                return CreatedAtAction(nameof(GetById), new { id = newCourse.CourseId }, newCourse);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while creating a new Course");
                return StatusCode(500, "Internal server error");
            }

        }

        [HttpPut]
        public IActionResult UpdateCourse([FromBody] Course updatedCourse)
        {
            try
            {
                _logger.LogInformation("Updating Course with ID: {id}", updatedCourse.CourseId);

                ICourse Course = _CourseManager.Get(updatedCourse.CourseId);

                if (Course == null)
                {
                    return NotFound("Course not found.");
                }

                // Updates the Courses information
                Course.CourseName = updatedCourse.CourseName;
                Course.Description = updatedCourse.Description;

                // Saves the updated Course 
                _CourseManager.Update(Course);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while updating Course with ID: {updatedCourse.CourseId}");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpDelete("{id:guid}")]
        public IActionResult DeleteCourse(Guid id)
        {
            try
            {
                _logger.LogInformation("Deleting Course with ID: {id}", id);

                // Finds the Course with their ID 
                ICourse Course = _CourseManager.Get(id);

                // Checks if they exist 
                if (Course == null)
                {
                    return NotFound("Course not found.");
                }

                // Deletes the Course 
                _CourseManager.Delete(id);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while deleting Course with ID: {id}");
                return StatusCode(500, "Internal server error");
            }
        }
    }
}