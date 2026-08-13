const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const UserSchema = new mongoose.Schema({

    name: { 

        type: String,
        required: [true, "Name is required"],
        trim: true  

    },

    email: {

        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],

    },

    password: {

        type: String,
        required: [true, "Password is required"],
        minlength: 6,
        select: false

    },

    role: {

        type: String, 
        enum: ['admin', 'customer'], 
        default: 'customer'
    },

    isActive: { 
        
        type: Boolean, 
        default: true 
    },

    phone: { 
        
        type: String, 
        trim: true 
    },

    address: {

      street: String,
      city: String,
      state: String,
      zip: String,
      country: String,

    }
},
  
{ timestamps: true }

)

UserSchema.pre('save', async function () {

    if(!this.isModified('password'))
        return 

    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
    
 
})

UserSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

UserSchema.methods.toJSON = function () {

  const obj = this.toObject()
  delete obj.password
  return obj

}

module.exports = mongoose.model('User', UserSchema)