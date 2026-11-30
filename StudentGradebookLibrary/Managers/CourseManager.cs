using StudentGradebookLibrary.Models;
using StudentGradebookLibrary.Repos;
using System;
using System.Collections.Generic;
using System.Linq;

namespace StudentGradebookLibrary.Managers
{
    public class CourseManager : ICourseManager
    {
        private readonly IRepo _repo;
        private readonly List<Course> _courses;

        public CourseManager(IRepo repo)
        {
            _repo = repo;
            _courses = _repo.GetCourses();
        }

        public Course Create(string title, string description)
        {
            var course = new Course(Guid.NewGuid(), title.Trim(), description.Trim());
            _courses.Add(course);
            _repo.SaveCourses(_courses);
            return course;
        }

        public List<Course> GetList()
        {
            return _courses.ToList();
        }

        public Course Get(Guid courseID)
        {
            return _courses.Find(course => course.CourseID == courseID);
        }
    }
}
