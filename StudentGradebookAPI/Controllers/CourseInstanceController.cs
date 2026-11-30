using Microsoft.AspNetCore.Mvc;
using StudentGradebookLibrary.Managers;
using StudentGradebookLibrary.Models;

namespace StudentGradebookAPI.Controllers;

[ApiController]
[Route("[controller]")]
public class CourseInstanceController : ControllerBase
{
    private readonly ICourseManager _courseManager;
    private readonly ICourseInstanceManager _manager;

    public CourseInstanceController(ICourseManager courseManager, ICourseInstanceManager manager)
    {
        _courseManager = courseManager;
        _manager = manager;
    }

    [HttpGet]
    public ActionResult<List<CourseInstance>> Get() => Ok(_manager.GetList());

    [HttpGet("{id:guid}")]
    public ActionResult<CourseInstance> GetById(Guid id)
    {
        var instance = _manager.Get(id);
        return instance == null ? NotFound("Course instance not found.") : Ok(instance);
    }

    [HttpPost]
    public ActionResult<CourseInstance> Post([FromBody] CreateCourseInstanceRequest request)
    {
        if (request.CourseID == Guid.Empty || !Enum.IsDefined(request.CourseTerm))
        {
            return BadRequest("A course and valid course term are required.");
        }

        if (request.CourseYear is < 1900 or > 2200)
        {
            return BadRequest("Course year must be between 1900 and 2200.");
        }

        if (_courseManager.Get(request.CourseID) == null)
        {
            return NotFound("Course not found.");
        }

        var instance = _manager.Create(request.CourseID, request.CourseTerm, request.CourseYear);
        return CreatedAtAction(nameof(GetById), new { id = instance.CourseInstanceID }, instance);
    }
}

public sealed class CreateCourseInstanceRequest
{
    public Guid CourseID { get; set; }
    public Semester CourseTerm { get; set; }
    public int CourseYear { get; set; }
}
