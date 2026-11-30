using StudentGradebookLibrary.Models;
using StudentGradebookLibrary.Repos;
using System;
using System.Collections.Generic;
using System.Linq;

namespace StudentGradebookLibrary.Managers
{
    public class CourseManager : ICourseManager
    {
        // List to hold courses in memory
        public List<ICourse> _courses = new List<ICourse>();
        // Repo used to save and load course data
        public IRepo _repo;

        public CourseManager (IRepo repo)
        {
            // Use the provided repo and then fill the courses
            _repo = repo;
            _courses = _repo.GetCourses();
        }

        public void Create(ICourse course)
        {
            ValidateCourse(course);

            // Check if a course with the same name already exists
            if (_courses.Exists(c => c.CourseName.Equals(course.CourseName, StringComparison.OrdinalIgnoreCase)))
            {
                throw new InvalidOperationException("Course already exists.");
            }

            // Add the new course to the list and save it using the repo
            course.CourseId = Guid.NewGuid(); // Assign a new unique ID to the course
            _courses.Add(course);
            _repo.SaveCourses(_courses);
        }

        public List<ICourse> GetAll()
        {
            // Load the courses from the repo to ensure we have the latest data
            _courses = _repo.GetCourses();
            return _courses;
        }

        public ICourse Get(Guid courseId)
        {
            // Return the course with the specified ID, or null if not found
            return _courses.FirstOrDefault(c => c.CourseId == courseId);
        }

        public void Update(ICourse course)
        {
            ValidateCourse(course);

            // Find the course to update
            var thisCourse = Get(course.CourseId);

            // If the course doesn't exist, throw an exception
            if (thisCourse == null)
            {
                throw new InvalidOperationException("Course doesn't exist.");
            }

            // Update the course's properties and save the changes using the repo
            thisCourse.CourseName = course.CourseName;
            thisCourse.Description = course.Description;
            _repo.SaveCourses(_courses);
        }

        public void Delete(Guid courseId)
        {
            // Find the course to delete
            var thisCourse = Get(courseId);

            // If the course doesn't exist, throw an exception
            if (thisCourse == null)
            {
                throw new InvalidOperationException("Course doesn't exist.");
            }

            // Remove the course from the list and save the changes using the repo
            _courses.Remove(thisCourse);
            _repo.SaveCourses(_courses);
        }

        // Private method to validate course data
        private static void ValidateCourse(ICourse course)
        {
            if (course == null)
            {
                throw new ArgumentNullException(nameof(course), "Course cannot be null.");
            }

            if (string.IsNullOrEmpty(course.CourseName))
            {
                throw new ArgumentException("Course name cannot be empty.", nameof(course.CourseName));
            }

            if (string.IsNullOrEmpty(course.Description))
            {
                throw new ArgumentException("Course description cannot be empty.", nameof(course.Description));
            }
        }

    }
}
