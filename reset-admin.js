const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const Admin = require('./models/Admin');

const resetAdminPassword = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/glensky-spirits';
    console.log('Connecting to database to reset admin password...');
    await mongoose.connect(mongoURI);

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@glensky-spirits.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminSecret123';

    if (!adminPassword || adminPassword.length < 6) {
      console.error('Error: Please provide a valid ADMIN_PASSWORD (minimum 6 characters) in the .env file.');
      process.exit(1);
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    // Update the admin document or create if it doesn't exist
    await Admin.findOneAndUpdate(
      { email: adminEmail.toLowerCase() },
      { password: hashedPassword },
      { upsert: true, new: true }
    );

    console.log('\n======================================================');
    console.log(`✅ SUCCESS: Admin account (${adminEmail}) has been updated.`);
    console.log(`🔑 New password is now set to what is written in your .env file.`);
    console.log('======================================================\n');
    
    process.exit(0);
  } catch (error) {
    console.error('Error resetting admin password:', error.message);
    process.exit(1);
  }
};

resetAdminPassword();
