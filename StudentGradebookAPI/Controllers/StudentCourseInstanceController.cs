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
        private readonly IStudentManager _studentManager;
        private readonly ICourseInstanceManager _courseInstanceManager;

        public StudentCourseInstanceController(
            IStudentCourseInstanceManager manager,
            IStudentManager studentManager,
            ICourseInstanceManager courseInstanceManager)
        {
            _manager = manager;
            _studentManager = studentManager;
            _courseInstanceManager = courseInstanceManager;
        }

        // Enroll a student in a course instance
        [HttpPost]
        public ActionResult<IStudentCourseInstance> Post([FromBody] EnrollStudentRequest request)
        {
            if (request.StudentID == Guid.Empty || request.CourseInstanceID == Guid.Empty)
            {
                return BadRequest("StudentID and CourseInstanceID are required.");
            }

            if (_studentManager.Get(request.StudentID) == null)
            {
                return NotFound("Student not found.");
            }

            if (_courseInstanceManager.Get(request.CourseInstanceID) == null)
            {
                return NotFound("Course instance not found.");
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

        // Set a student's grade for a course instance
        [HttpPut]
        public IActionResult Put([FromBody] SetGradeRequest request)
        {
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

        // Unenroll a student from a course instance
        [HttpDelete("{studentId:guid}/{courseInstanceId:guid}")]
        public IActionResult Delete(Guid studentId, Guid courseInstanceId)
        {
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

        //Get course instance enrollments for a specific student
        [HttpGet("student/{studentID:guid}")]
        public ActionResult<List<IStudentCourseInstance>> GetByStudent(Guid studentID)
        {
            if (studentID == Guid.Empty)
            {
                return BadRequest("StudentID is required.");
            }

            var enrollments = _manager.GetEnrollmentsForStudent(studentID);
            return Ok(enrollments);
        }

        //Get student enrollments for a specific course instance
        [HttpGet("course/{courseInstanceID:guid}")]
        public ActionResult<List<IStudentCourseInstance>> GetByCourse(Guid courseInstanceID)
        {
            if (courseInstanceID == Guid.Empty)
            {
                return BadRequest("CourseInstanceID is required.");
            }

            var enrollments = _manager.GetEnrollmentsForCourse(courseInstanceID);
            return Ok(enrollments);
        }

    }
}
