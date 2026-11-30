using Microsoft.AspNetCore.Mvc;
using StudentGradebookLibrary.Managers;
using StudentGradebookLibrary.Models;

namespace StudentGradebookAPI.Controllers;

[ApiController]
[Route("[controller]")]
public class CourseController : ControllerBase
{
    private readonly ICourseManager _manager;

    public CourseController(ICourseManager manager)
    {
        _manager = manager;
    }

    [HttpGet]
    public ActionResult<List<Course>> Get() => Ok(_manager.GetList());

    [HttpGet("{id:guid}")]
    public ActionResult<Course> GetById(Guid id)
    {
        var course = _manager.Get(id);
        return course == null ? NotFound("Course not found.") : Ok(course);
    }

    [HttpPost]
    public ActionResult<Course> Post([FromBody] Course request)
    {
        if (string.IsNullOrWhiteSpace(request.Title) || string.IsNullOrWhiteSpace(request.Description))
        {
            return BadRequest("Title and description are required.");
        }

        var course = _manager.Create(request.Title, request.Description);
        return CreatedAtAction(nameof(GetById), new { id = course.CourseID }, course);
    }
}
