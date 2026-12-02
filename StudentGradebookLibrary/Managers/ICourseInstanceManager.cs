#nullable enable

using System;
using System.Collections.Generic;
using StudentGradebookLibrary.Models;

namespace StudentGradebookLibrary.Managers
{
    public interface ICourseInstanceManager
    {
        void Create(ICourseInstance CourseInstance);
        List<ICourseInstance> GetAll();
        ICourseInstance Get(Guid courseInstanceId);
        void Update(ICourseInstance CourseInstance);
        void Delete(Guid CourseInstanceId);
    }
}