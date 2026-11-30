using StudentGradebookLibrary.Models;
using System;
using System.Collections.Generic;

namespace StudentGradebookLibrary.Managers
{
    public interface ICourseManager
    {
        Course Create(string title, string description);
        List<Course> GetList();
        Course Get(Guid courseID);
    }
}