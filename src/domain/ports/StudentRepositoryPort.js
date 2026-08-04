/** @typedef {import('../entities/Student.js').Student} Student */

/**
 * @typedef {Object} StudentSearchFilters
 * @property {string} [query]
 * @property {string} [status]
 * @property {string} [sex]
 * @property {string} [department]
 * @property {string} [degree]
 * @property {string} [program]
 * @property {string} [campus]
 */

/**
 * @typedef {Object} StudentRepositoryPort
 * @property {() => Promise<Student[]>} findAll
 * @property {(filters: StudentSearchFilters) => Promise<Student[]>} search
 * @property {(id: string) => Promise<Student|null>} findById
 * @property {(student: Student) => Promise<Student>} save
 * @property {(id: string) => Promise<void>} setSelectedId
 * @property {() => Promise<Student|null>} getSelected
 * @property {() => Promise<void>} clearSelected
 */

export {};
