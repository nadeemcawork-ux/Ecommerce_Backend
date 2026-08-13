const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');

const protect =  asyncHandler(async (req, res, next) => {

    let token
    const authHeader = req.headers.authorization

    if(authHeader && authHeader.startsWith('Bearer ')){

        token = authHeader.split(' ')[1]
    }

    if(!token){

        throw new ApiError(401, 'Not authorized, no token provided')
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await User.findById(decoded.id)

    if (!user) {

    throw new ApiError(401, 'User belonging to this token no longer exists');

   }

   if (!user.isActive) {

    throw new ApiError(403, 'Account is deactivated. Contact support.');

  }

  req.user = user
  next()

})


const restrictTo = (...roles) => (req ,res, next) => {

    if(!roles.includes(req.user.role)){

        throw new ApiError(403, 'You do not have permission to perform this action');
    }

    next()

}

module.exports = {protect, restrictTo}