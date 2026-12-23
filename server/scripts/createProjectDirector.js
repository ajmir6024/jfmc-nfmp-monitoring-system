
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';

dotenv.config();

const setupProjectDirector = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    let director = await User.findOne({
      email: 'tempdirector@mail.com',
    }).select('+password');

    if (!director) {
      const existingDirector = await User.findOne({
        role: 'project_director',
      });

      if (existingDirector) {
        throw new Error(
          'Another Project Director already exists. No account was changed.'
        );
      }

      director = new User({
        fullName: 'Temporary Project Director',
        email: 'tempdirector@mail.com',
        password: 'Abcd1234@#',
        role: 'project_director',
        status: 'approved',
      });
    } else {
      if (director.role !== 'project_director') {
        throw new Error('The temporary email belongs to a different role.');
      }

      director.password = 'Abcd1234@#';
      director.status = 'approved';
    }

    await director.save();

    console.log('\nProject Director account is ready!');
    console.log('Email: tempdirector@mail.com');
    console.log('Password: Abcd1234@#');
    console.log('Role:', director.role);
    console.log('Status:', director.status);

  } catch (error) {
    console.error('Setup failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

setupProjectDirector();
