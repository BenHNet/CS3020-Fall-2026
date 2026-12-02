using Microsoft.AspNetCore.Mvc;
using Serilog.Core;
using StudentGradebookLibrary;
using StudentGradebookLibrary.Managers;
using StudentGradebookLibrary.Models;

namespace StudentGradebookAPI.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class StudentController : ControllerBase
    {
        private readonly IStudentManager _studentManager;

        private readonly ILogger<StudentController> _logger;

        public StudentController(IStudentManager studentManager, ILogger<StudentController> logger)
        {
            _logger = logger;
            _studentManager = studentManager;
        }

        [HttpGet]
        public ActionResult<List<Student>> Get()
        {
            try
            {
                _logger.LogInformation("Fetching all students");

                var students = _studentManager.GetAll();
                return Ok(students);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while fetching students");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("{id:guid}")]
        public ActionResult<IStudent> GetById(Guid id)
        {
            try
            {
                _logger.LogInformation("Fetching student with ID: {id}", id);

                IStudent student = _studentManager.Get(id);

                if (student == null)
                {
                    return NotFound("Student not found.");
                }

                return Ok(student);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while fetching student with ID: {id}");
                return StatusCode(500, "Internal server error");
            }
        }

        // Creates a new student from the request body
        [HttpPost]
        public ActionResult<IStudent> Post([FromBody] Student newStudent)
        {
            try
            {
                _logger.LogInformation("Creating a new student");

                // Checks that the required info was sent
                if (string.IsNullOrWhiteSpace(newStudent.FirstName) ||
                    string.IsNullOrWhiteSpace(newStudent.LastName))
                {
                    return BadRequest("FirstName and LastName are required.");
                }

                // Saves the student
                _studentManager.Create(newStudent);

                // Returns 201 Created with a link to GET the new student
                return CreatedAtAction(nameof(GetById), new { id = newStudent.StudentId }, newStudent);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while creating a new student");
                return StatusCode(500, "Internal server error");
            }

        }

        [HttpPut]
        public IActionResult UpdateStudent([FromBody] Student updatedStudent)
        {
            try
            {
                _logger.LogInformation("Updating student with ID: {id}", updatedStudent.StudentId);

                IStudent student = _studentManager.Get(updatedStudent.StudentId);

                if (student == null)
                {
                    return NotFound("Student not found.");
                }

                // Updates the students information
                student.FirstName = updatedStudent.FirstName;
                student.LastName = updatedStudent.LastName;

                // Saves the updated student 
                _studentManager.Update(student);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while updating student with ID: {updatedStudent.StudentId}");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpDelete("{id:guid}")]
        public IActionResult DeleteStudent(Guid id)
        {
            try
            {
                _logger.LogInformation("Deleting student with ID: {id}", id);

                // Finds the student with their ID 
                IStudent student = _studentManager.Get(id);

                // Checks if they exist 
                if (student == null)
                {
                    return NotFound("Student not found.");
                }

                // Deletes the student 
                _studentManager.Delete(id);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while deleting student with ID: {id}");
                return StatusCode(500, "Internal server error");
            }
        }
    }
}