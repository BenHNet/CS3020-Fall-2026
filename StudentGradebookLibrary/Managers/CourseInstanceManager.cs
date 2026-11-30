#nullable enable

using StudentGradebookLibrary.Models;
using StudentGradebookLibrary.Repos;
using System;
using System.Collections.Generic;
using System.Linq;

namespace StudentGradebookLibrary.Managers
{
    public class CourseInstanceManager : ICourseInstanceManager
    {
        private readonly IRepo _repo;
        private readonly List<CourseInstance> _courseInstances;

        public CourseInstanceManager(IRepo repo)
        {
            _repo = repo;
            _courseInstances = _repo.GetCourseInstances();
        }

        // Schedule an instance of an existing course.
        public CourseInstance Create(Guid courseId, Semester semester, int year)
        {
            var instance = new CourseInstance(
                Guid.NewGuid(), courseId, semester, year);

            _courseInstances.Add(instance);
            _repo.SaveCourseInstances(_courseInstances);
            return instance;
        }

        // Return a copy so callers can't add or remove entries directly.
        public List<CourseInstance> GetList()
        {
            return _courseInstances.ToList();
        }

        // Return null if there is no instance with this ID.
        public CourseInstance? Get(Guid courseInstanceId)
        {
            return _courseInstances.Find(instance =>
                instance.CourseInstanceID == courseInstanceId);
        }

        // Return true only if an instance was removed.
        public bool Delete(Guid courseInstanceId)
        {
            var instance = Get(courseInstanceId);
            return instance != null && _courseInstances.Remove(instance);
        }

        // Update the semester and year of an existing course instance.
        public void Update(Guid courseInstanceID, Semester semester, int year)
        {
            var instance = Get(courseInstanceID);

            if (instance == null)
            {
                return;
            }

            instance.CourseTerm = semester;
            instance.CourseYear = year;
            _repo.SaveCourseInstances(_courseInstances);
        }
    }
}
