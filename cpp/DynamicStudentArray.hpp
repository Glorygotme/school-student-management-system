#ifndef DYNAMIC_STUDENT_ARRAY_HPP
#define DYNAMIC_STUDENT_ARRAY_HPP

#include "Student.hpp"
#include <string>
#include <vector>

class DynamicStudentArray {
private:
    Student* students;
    int size;
    int capacity;

    void resize();
    static std::string toLower(const std::string& text);

public:
    explicit DynamicStudentArray(int initialCapacity = 2);
    ~DynamicStudentArray();

    // Prevent shallow copies of the raw dynamic array
    DynamicStudentArray(const DynamicStudentArray&) = delete;
    DynamicStudentArray& operator=(const DynamicStudentArray&) = delete;

    // Core dynamic array operations
    void insert(const Student& student);
    bool updateAt(int index, const Student& updated);
    bool deleteAt(int index);

    // Queries & algorithms
    std::vector<Student> getAll() const;
    std::vector<Student> getByClass(const std::string& className) const;
    std::vector<Student> search(const std::string& query) const;
    void bubbleSortByName();
    SchoolStatistics getStatistics(int totalClasses) const;

    // Capacity & size inspection
    int getSize() const { return size; }
    int getCapacity() const { return capacity; }
    const Student* getAt(int index) const;
};

#endif // DYNAMIC_STUDENT_ARRAY_HPP
