import { Department } from '../models/Department';

export const departmentService = {
  listDepartments: async (filter: any = {}, page = 1, limit = 10, search = '') => {
    const skip = (page - 1) * limit;
    const query: any = { ...filter };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    const [departments, total] = await Promise.all([
      Department.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Department.countDocuments(query),
    ]);
    return { items: departments, total, page, limit };
  },

  getDepartmentById: async (id: string) => {
    return Department.findById(id);
  },

  createDepartment: async (data: any) => {
    const department = new Department(data);
    return department.save();
  },

  updateDepartment: async (id: string, data: any) => {
    return Department.findByIdAndUpdate(id, data, { new: true });
  },

  deleteDepartment: async (id: string) => {
    return Department.findByIdAndDelete(id);
  },
};

export default departmentService;
