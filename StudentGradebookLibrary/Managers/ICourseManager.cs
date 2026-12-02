using StudentGradebookLibrary.Models;
using System;
using System.Collections.Generic;

namespace StudentGradebookLibrary.Managers
{
    public interface ICourseManager
    {
        void Create(ICourse course);

        ICourse Get(Guid courseId);

        List<ICourse> GetAll();

        void Delete(Guid courseId);

        void Update(ICourse course);
    }
}