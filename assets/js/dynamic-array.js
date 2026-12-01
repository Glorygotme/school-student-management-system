// -------------------------------------------------------------------------
// 2. DYNAMIC ARRAY STUDENT MANAGER (Mirrors C++ Dynamic Array Logic)
// -------------------------------------------------------------------------
class DynamicStudentArray {
  constructor() {
    this.capacity = 2;
    this.size = 0;
    this.students = new Array(this.capacity).fill(null);
  }

  resize() {
    const newCapacity = this.capacity * 2;
    const newArray = new Array(newCapacity).fill(null);
    for (let i = 0; i < this.size; i++) {
      newArray[i] = this.students[i];
    }
    this.students = newArray;
    this.capacity = newCapacity;
  }

  insert(student) {
    if (this.size === this.capacity) {
      this.resize();
    }
    this.students[this.size] = { ...student };
    this.size++;
  }

  updateAt(index, updatedFields) {
    if (index < 0 || index >= this.size) return false;
    this.students[index] = { ...this.students[index], ...updatedFields };
    return true;
  }

  deleteAt(index) {
    if (index < 0 || index >= this.size) return false;
    for (let i = index; i < this.size - 1; i++) {
      this.students[i] = this.students[i + 1];
    }
    this.students[this.size - 1] = null;
    this.size--;
    return true;
  }

  getAll() {
    const list = [];
    for (let i = 0; i < this.size; i++) {
      list.push({ ...this.students[i], _index: i });
    }
    return list;
  }

  getByClass(className) {
    const result = [];
    for (let i = 0; i < this.size; i++) {
      if (this.students[i].className === className) {
        result.push({ ...this.students[i], _index: i });
      }
    }
    return result;
  }

  search(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return this.getAll();
    const result = [];
    for (let i = 0; i < this.size; i++) {
      const s = this.students[i];
      const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
      if (
        fullName.includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q) ||
        s.parentPhone.toLowerCase().includes(q)
      ) {
        result.push({ ...s, _index: i });
      }
    }
    return result;
  }

  // Bubble Sort by Full Name
  bubbleSortByName() {
    for (let i = 0; i < this.size - 1; i++) {
      for (let j = 0; j < this.size - i - 1; j++) {
        const nameA = `${this.students[j].firstName} ${this.students[j].lastName}`.toLowerCase();
        const nameB = `${this.students[j + 1].firstName} ${this.students[j + 1].lastName}`.toLowerCase();
        if (nameA > nameB) {
          const temp = this.students[j];
          this.students[j] = this.students[j + 1];
          this.students[j + 1] = temp;
        }
      }
    }
  }

  getStatistics(totalClasses) {
    let male = 0;
    let female = 0;
    for (let i = 0; i < this.size; i++) {
      if (this.students[i].gender === 'Male') male++;
      else if (this.students[i].gender === 'Female') female++;
    }
    return {
      totalStudents: this.size,
      totalClasses,
      maleStudents: male,
      femaleStudents: female
    };
  }
}

