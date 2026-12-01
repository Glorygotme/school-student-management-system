#include "DynamicStudentArray.hpp"
#include <algorithm>
#include <cctype>

DynamicStudentArray::DynamicStudentArray(int initialCapacity)
    : size(0), capacity(initialCapacity > 0 ? initialCapacity : 2) {
    students = new Student[capacity];
}

DynamicStudentArray::~DynamicStudentArray() {
    delete[] students;
}

void DynamicStudentArray::resize() {
    int newCapacity = capacity * 2;
    Student* newArray = new Student[newCapacity];

    for (int i = 0; i < size; ++i) {
        newArray[i] = students[i];
    }

    delete[] students;
    students = newArray;
    capacity = newCapacity;
}

std::string DynamicStudentArray::toLower(const std::string& text) {
    std::string out = text;
    std::transform(out.begin(), out.end(), out.begin(),
                   [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
    return out;
}

void DynamicStudentArray::insert(const Student& student) {
    if (size == capacity) {
        resize();
    }
    students[size] = student;
    size++;
}

bool DynamicStudentArray::updateAt(int index, const Student& updated) {
    if (index < 0 || index >= size) {
        return false;
    }
    students[index] = updated;
    return true;
}

bool DynamicStudentArray::deleteAt(int index) {
    if (index < 0 || index >= size) {
        return false;
    }
    // Left-shift elements to keep the dynamic array contiguous
    for (int i = index; i < size - 1; ++i) {
        students[i] = students[i + 1];
    }
    size--;
    return true;
}

std::vector<Student> DynamicStudentArray::getAll() const {
    std::vector<Student> list;
    list.reserve(size);
    for (int i = 0; i < size; ++i) {
        list.push_back(students[i]);
    }
    return list;
}

std::vector<Student> DynamicStudentArray::getByClass(const std::string& className) const {
    std::vector<Student> result;
    for (int i = 0; i < size; ++i) {
        if (students[i].className == className) {
            result.push_back(students[i]);
        }
    }
    return result;
}

std::vector<Student> DynamicStudentArray::search(const std::string& query) const {
    std::string q = toLower(query);
    if (q.empty()) {
        return getAll();
    }

    std::vector<Student> result;
    for (int i = 0; i < size; ++i) {
        const Student& s = students[i];
        std::string fullName = toLower(s.firstName + " " + s.lastName);
        if (fullName.find(q) != std::string::npos ||
            toLower(s.className).find(q) != std::string::npos ||
            toLower(s.parentName).find(q) != std::string::npos ||
            toLower(s.parentPhone).find(q) != std::string::npos) {
            result.push_back(s);
        }
    }
    return result;
}

void DynamicStudentArray::bubbleSortByName() {
    for (int i = 0; i < size - 1; ++i) {
        for (int j = 0; j < size - i - 1; ++j) {
            std::string nameA = toLower(students[j].firstName + " " + students[j].lastName);
            std::string nameB = toLower(students[j + 1].firstName + " " + students[j + 1].lastName);
            if (nameA > nameB) {
                Student temp = students[j];
                students[j] = students[j + 1];
                students[j + 1] = temp;
            }
        }
    }
}

SchoolStatistics DynamicStudentArray::getStatistics(int totalClasses) const {
    SchoolStatistics stats;
    stats.totalStudents = size;
    stats.totalClasses = totalClasses;

    for (int i = 0; i < size; ++i) {
        if (students[i].gender == "Male") {
            stats.maleStudents++;
        } else if (students[i].gender == "Female") {
            stats.femaleStudents++;
        }
    }
    return stats;
}

const Student* DynamicStudentArray::getAt(int index) const {
    if (index < 0 || index >= size) {
        return nullptr;
    }
    return &students[index];
}
