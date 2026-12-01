// -------------------------------------------------------------------------
// 3. APPLICATION STATE & LOCAL STORAGE PERSISTENCE
// -------------------------------------------------------------------------
const studentManager = new DynamicStudentArray();

const appState = {
  currentView: 'dashboard',
  selectedClass: 'Class 1',
  classesSubmenuOpen: true,
  classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6'],
  schoolName: localStorage.getItem('school_name_v2') || 'St. Jude Basic School',
  academicYear: localStorage.getItem('school_term_v2') || '2026 / 2027 Academic Year',
  adminName: localStorage.getItem('school_admin_v2') || 'Head Administrator',
  currentAdmin: null,
  searchQuery: '',
  filterClass: 'ALL',
  printTargetClass: 'Class 1'
};

const INITIAL_STUDENTS = [
  { firstName: 'Kwame', lastName: 'Asante', gender: 'Male', age: 6, dateOfBirth: '2020-03-14', className: 'Class 1', parentName: 'Samuel Asante', parentPhone: '0244123456', address: '12 Independence Ave, Accra', photo: '' },
  { firstName: 'Abena', lastName: 'Mensah', gender: 'Female', age: 7, dateOfBirth: '2019-07-22', className: 'Class 1', parentName: 'Grace Mensah', parentPhone: '0554987654', address: '44 Osu Oxford St, Accra', photo: '' },
  { firstName: 'Kofi', lastName: 'Boateng', gender: 'Male', age: 8, dateOfBirth: '2018-01-10', className: 'Class 2', parentName: 'Daniel Boateng', parentPhone: '0209876543', address: '5 Cantonments Rd, Accra', photo: '' },
  { firstName: 'John', lastName: 'Mensah', gender: 'Male', age: 10, dateOfBirth: '2016-05-18', className: 'Class 3', parentName: 'Peter Mensah', parentPhone: '0244556677', address: '18 Dansoman High St, Accra', photo: '' },
  { firstName: 'Mary', lastName: 'Owusu', gender: 'Female', age: 9, dateOfBirth: '2017-09-03', className: 'Class 3', parentName: 'Beatrice Owusu', parentPhone: '0551239876', address: '9 East Legon, Accra', photo: '' },
  { firstName: 'Ama', lastName: 'Osei', gender: 'Female', age: 11, dateOfBirth: '2015-11-28', className: 'Class 4', parentName: 'Joseph Osei', parentPhone: '0277654321', address: '22 Tema Community 11', photo: '' },
  { firstName: 'Yaw', lastName: 'Appiah', gender: 'Male', age: 12, dateOfBirth: '2014-04-09', className: 'Class 5', parentName: 'Comfort Appiah', parentPhone: '0249112233', address: '7 Madina Zongo Junction', photo: '' },
  { firstName: 'Efua', lastName: 'Quansah', gender: 'Female', age: 13, dateOfBirth: '2013-08-19', className: 'Class 6', parentName: 'Emmanuel Quansah', parentPhone: '0503344556', address: '31 Spintex Road, Accra', photo: '' }
];

function persistToStorage() {
  localStorage.setItem('school_students_offline_v1', JSON.stringify(studentManager.getAll().map(({ _index, ...rest }) => rest)));
  localStorage.setItem('school_classes_offline_v1', JSON.stringify(appState.classes));
}

function initializeDataStore() {
  const savedClasses = localStorage.getItem('school_classes_offline_v1');
  if (savedClasses) {
    try {
      const parsed = JSON.parse(savedClasses);
      if (Array.isArray(parsed) && parsed.length > 0) appState.classes = parsed;
    } catch (e) {}
  }

  const savedStudents = localStorage.getItem('school_students_offline_v1');
  if (savedStudents) {
    try {
      const list = JSON.parse(savedStudents);
      if (Array.isArray(list)) {
        list.forEach(s => studentManager.insert(s));
        return;
      }
    } catch (e) {}
  }

  INITIAL_STUDENTS.forEach(s => studentManager.insert(s));
  persistToStorage();
}

