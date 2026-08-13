require('dotenv').config()
const mongoose = require('mongoose')
const connectDB = require('../config/db')
const User = require('../models/User')

const seedAdmin = async () => {

  await connectDB();

  const email = process.env.ADMIN_EMAIL || 'nadeem@admin.com'
  const password = process.env.ADMIN_PASSWORD || 'Nad@123'

  const existing = await User.findOne({ email })
  if (existing) {

    console.log(`Admin already exists: ${email}`)
    process.exit(0);

  }

  const admin = await User.create({

    name: 'Admin',
    email,
    password,
    role: 'admin',

  });

  console.log(`Admin created: ${admin.email}`)
  process.exit(0)
  
}

seedAdmin().catch((err) => {

  console.error('Seeding failed:', err.message)
  process.exit(1)

})