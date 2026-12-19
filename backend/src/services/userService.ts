import { User, IUser } from '../models/User';

export const userService = {
  listUsers: async (filter: any = {}, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(filter).select('-password -refreshToken').skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(filter),
    ]);
    return { items: users, total, page, limit };
  },

  getUserById: async (id: string) => {
    return User.findById(id).select('-password -refreshToken');
  },

  createUser: async (data: Partial<IUser>) => {
    const user = new User(data);
    return user.save();
  },

  updateUser: async (id: string, data: Partial<IUser>) => {
    return User.findByIdAndUpdate(id, data, { new: true }).select('-password -refreshToken');
  },

  deleteUser: async (id: string) => {
    return User.findByIdAndDelete(id);
  },
};

export default userService;
