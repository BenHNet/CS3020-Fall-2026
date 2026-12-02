using Microsoft.AspNetCore.Mvc;
using StudentGradebookLibrary.Managers;
using StudentGradebookLibrary.Models;

namespace StudentGradebookAPI.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class StudentCourseInstanceController : ControllerBase
    {
        private readonly IStudentCourseInstanceManager _manager;
        private readonly ILogger<StudentController> _logger;

        public StudentCourseInstanceController(IStudentCourseInstanceManager manager, ILogger<StudentController> logger)
        {
            _logger = logger;
            _manager = manager;
        }

        // Enroll a student in a course instance
        [HttpPost]
        public ActionResult<IStudentCourseInstance> Post([FromBody] EnrollStudentRequest request)
        {
            try
            {
                _logger.LogInformation("Enrolling student with ID: {id} in course instance with ID: {courseInstanceId}", request.StudentID, request.CourseInstanceID);

                if (request.StudentID == Guid.Empty || request.CourseInstanceID == Guid.Empty)
                {
                    return BadRequest("StudentID and CourseInstanceID are required.");
                }

                try
                {
                    var enrollment = _manager.Enroll(request.StudentID, request.CourseInstanceID);
                    return StatusCode(StatusCodes.Status201Created, enrollment);
                }
                catch (InvalidOperationException ex)
                {
                    return Conflict(ex.Message);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while enrolling student with ID: {request.StudentID} in course instance with ID: {request.CourseInstanceID}");
                return StatusCode(500, "Internal server error");
            }
        }

        // Set a student's grade for a course instance
        [HttpPut]
        public IActionResult Put([FromBody] SetGradeRequest request)
        {
            try
            {
                _logger.LogInformation("Updating grade for student with ID: {id}", request.StudentID);

                if (request.StudentID == Guid.Empty || request.CourseInstanceID == Guid.Empty)
                {
                    return BadRequest("StudentID and CourseInstanceID are required.");
                }

                try
                {
                    // Grade is non-null here: [ApiController] returns 400 before this runs if [Required] fails
                    _manager.SetGrade(request.StudentID, request.CourseInstanceID, request.Grade!.Value);
                }
                catch (InvalidOperationException ex)
                {
                    return NotFound(ex.Message);
                }

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while updating grade for student with ID: {request.StudentID}");
                return StatusCode(500, "Internal server error");
            }
        }

        // Unenroll a student from a course instance
        [HttpDelete("{studentId:guid}/{courseInstanceId:guid}")]
        public IActionResult Delete(Guid studentId, Guid courseInstanceId)
        {
            try
            {
                _logger.LogInformation("Unenrolling student with ID: {id} from course instance with ID: {courseInstanceId}", studentId, courseInstanceId);

                if (studentId == Guid.Empty || courseInstanceId == Guid.Empty)
                {
                    return BadRequest("StudentID and CourseInstanceID are required.");
                }

                try
                {
                    _manager.UnEnroll(studentId, courseInstanceId);
                }
                catch (InvalidOperationException ex)
                {
                    return NotFound(ex.Message);
                }

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while unenrolling student with ID: {studentId} from course instance with ID: {courseInstanceId}");
                return StatusCode(500, "Internal server error");
            }
        }

        //Get course instance enrollments for a specific student
        [HttpGet("student/{studentID:guid}")]
        public ActionResult<List<IStudentCourseInstance>> GetByStudent(Guid studentID)
        {
            try
            {
                _logger.LogInformation("Fetching courses for student with ID: {id}", studentID);

                if (studentID == Guid.Empty)
                {
                    return BadRequest("StudentID is required.");
                }

                var enrollments = _manager.GetEnrollmentsForStudent(studentID);
                return Ok(enrollments);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while fetching courses for student with ID: {studentID}");
                return StatusCode(500, "Internal server error");
            }
        }

        //Get student enrollments for a specific course instance
        [HttpGet("course/{courseInstanceID:guid}")]
        public ActionResult<List<IStudentCourseInstance>> GetByCourse(Guid courseInstanceID)
        {
            try
            {
                _logger.LogInformation("Fetching students for course instance with ID: {id}", courseInstanceID);

                if (courseInstanceID == Guid.Empty)
                {
                    return BadRequest("CourseInstanceID is required.");
                }

                var enrollments = _manager.GetEnrollmentsForCourse(courseInstanceID);
                return Ok(enrollments);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"An error occurred while fetching students for course instance with ID: {courseInstanceID}");
                return StatusCode(500, "Internal server error");
            }
        }

    }
}
