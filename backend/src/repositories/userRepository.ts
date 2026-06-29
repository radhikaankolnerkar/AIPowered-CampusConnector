import User, { IUser } from '../models/User';

export const findUserByEmail = async (email: string): Promise<IUser | null> => {
  return User.findOne({ email });
};

export const findUserByPhone = async (phone: string): Promise<IUser | null> => {
  return User.findOne({ phone });
};

export const createUser = async (userData: any): Promise<IUser> => {
  const user = new User(userData);
  return user.save();
};

export const findUserById = async (id: string): Promise<IUser | null> => {
  return User.findById(id);
};
