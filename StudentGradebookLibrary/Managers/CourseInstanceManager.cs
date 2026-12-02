using StudentGradebookLibrary.Models;
using StudentGradebookLibrary.Repos;
using System;
using System.Collections.Generic;
using System.Linq;

namespace StudentGradebookLibrary.Managers
{
    public class CourseInstanceManager : ICourseInstanceManager
    {
        // List to hold CourseInstances in memory
        public List<ICourseInstance> _CourseInstances = new List<ICourseInstance>();
        // Repo used to save and load CourseInstance data
        public IRepo _repo;

        public CourseInstanceManager(IRepo repo)
        {
            // Use the provided repo and then fill the CourseInstances
            _repo = repo;
            _CourseInstances = _repo.GetCourseInstances();
        }

        public void Create(ICourseInstance CourseInstance)
        {
            ValidateCourseInstance(CourseInstance);

            // Check if a CourseInstance with the same name already exists
            if (_CourseInstances.Exists(c => c.CourseID == CourseInstance.CourseID && 
                c.CourseTerm == CourseInstance.CourseTerm && 
                c.CourseYear == CourseInstance.CourseYear))
            {
                throw new InvalidOperationException("CourseInstance already exists.");
            }

            // Add the new CourseInstance to the list and save it using the repo
            CourseInstance.CourseInstanceId = Guid.NewGuid(); // Assign a new unique ID to the CourseInstance
            _CourseInstances.Add(CourseInstance);
            _repo.SaveCourseInstances(_CourseInstances);
        }

        public List<ICourseInstance> GetAll()
        {
            // Load the CourseInstances from the repo to ensure we have the latest data
            _CourseInstances = _repo.GetCourseInstances();
            return _CourseInstances;
        }

        public ICourseInstance Get(Guid CourseInstanceId)
        {
            // Return the CourseInstance with the specified ID, or null if not found
            return _CourseInstances.FirstOrDefault(c => c.CourseInstanceId == CourseInstanceId);
        }

        public void Update(ICourseInstance CourseInstance)
        {
            ValidateCourseInstance(CourseInstance);

            // Find the CourseInstance to update
            var thisCourseInstance = Get(CourseInstance.CourseInstanceId);

            // If the CourseInstance doesn't exist, throw an exception
            if (thisCourseInstance == null)
            {
                throw new InvalidOperationException("CourseInstance doesn't exist.");
            }

            // Update the CourseInstance's properties and save the changes using the repo
            thisCourseInstance.CourseID = CourseInstance.CourseID;
            thisCourseInstance.CourseTerm = CourseInstance.CourseTerm;
            thisCourseInstance.CourseYear = CourseInstance.CourseYear;
            _repo.SaveCourseInstances(_CourseInstances);
        }

        public void Delete(Guid CourseInstanceId)
        {
            // Find the CourseInstance to delete
            var thisCourseInstance = Get(CourseInstanceId);

            // If the CourseInstance doesn't exist, throw an exception
            if (thisCourseInstance == null)
            {
                throw new InvalidOperationException("CourseInstance doesn't exist.");
            }

            // Remove the CourseInstance from the list and save the changes using the repo
            _CourseInstances.Remove(thisCourseInstance);
            _repo.SaveCourseInstances(_CourseInstances);
        }

        // Private method to validate CourseInstance data
        private static void ValidateCourseInstance(ICourseInstance CourseInstance)
        {
            if (CourseInstance == null)
            {
                throw new ArgumentNullException(nameof(CourseInstance), "CourseInstance cannot be null.");
            }

            if (CourseInstance.CourseID == Guid.Empty)
            {
                throw new ArgumentException("CourseInstance course ID cannot be empty.", nameof(CourseInstance.CourseID));
            }

            if (!Enum.IsDefined(CourseInstance.CourseTerm))
            {
                throw new ArgumentException("CourseInstance course term is invalid.", nameof(CourseInstance.CourseTerm));
            }

            if (CourseInstance.CourseYear <= 0)
            {
                throw new ArgumentException("CourseInstance course year must be a positive integer.", nameof(CourseInstance.CourseYear));
            }
        }

    }
}
