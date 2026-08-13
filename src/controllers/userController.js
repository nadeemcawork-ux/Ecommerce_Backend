const asyncHandler = require('../utils/asyncHandler')
const ApiError = require('../utils/ApiError')
const User = require('../models/User')

const listUsers = asyncHandler(async (req, res) =>{

    const {role, isActive, page = 1, limit = 20} = req.query

    const filter = {}
    if(role) filter.role = role
    if(isActive !== undefined) filter.isActive = isActive === 'true'

    const skip = (Number(page) - 1) * Number(limit)

    const [users, total] = await Promise.all([
        
        User.find(filter).skip(skip).limit(Number(limit)).sort({createdAt: -1}),
        User.countDocuments(filter)

    ])

    res.status(200).json({

        success: true,
        data: users,
        pagination: {

            total, 
            page: Number(page), 
            pages: Math.ceil(total/limit)

        }
    })
})

    const setUserActiveStatus = asyncHandler(async (req, res) => {
        
        const { isActive } = req.body
        
        if (typeof isActive !== 'boolean') {
            
            throw new ApiError(400, 'isActive must be a boolean')
        }
        
        const user = await User.findByIdAndUpdate(
            
            req.params.id,
            { isActive },
            { new: true }

        )

        if (!user) throw new ApiError(404, 'User not found')

        res.status(200).json({ success: true, data: user })

})

module.exports = { listUsers, setUserActiveStatus };