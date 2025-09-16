const Analysis = require('../models/Analysis');
const Branch = require('../models/Branch');

const createAnalysis = async (req, res) => {
    try {
        const { name, testType, price, durationInDays, sections, isActive } = req.body;

        // Validate required fields
        if (!name || !testType || !durationInDays) {
            return res.status(400).json({
                success: false,
                message: 'Name, testType, and durationInDays are required'
            });
        }

        // Validate testType enum
        const validTestTypes = ['blood', 'urine', 'imaging', 'other'];
        if (!validTestTypes.includes(testType)) {
            return res.status(400).json({
                message: `Invalid testType. Must be one of: ${validTestTypes.join(', ')}`
            });
        }

        // Validate sections if provided
        if (sections && sections.length > 0) {
            for (let i = 0; i < sections.length; i++) {
                const section = sections[i];
                if (!section.subtitle || !section.description) {
                    return res.status(400).json({
                        message: `Section ${i + 1}: subtitle and description are required`
                    });
                }
            }
        }

        // Create new analysis
        const analysis = new Analysis({
            name: name.trim(),
            testType,
            price: price || 0,
            durationInDays,
            isActive: isActive !== undefined ? isActive : true,
            sections: sections || []
        });

        await analysis.save();

        res.status(201).json({
            message: 'Analysis created successfully',
            analysis: analysis.toSafeJSON()
        });
    } catch (error) {
        console.error('Error creating analysis:', error);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                message: 'Validation error',
                errors
            });
        }

        res.status(500).json({
            message: 'Failed to create analysis',
            error: error.message
        });
    }
};

const createBranch = async (req, res) => {
    try {
        const { name, address, phone, email, latitude, longitude } = req.body;

        // Validate required fields
        if (!name || !address || latitude === undefined || longitude === undefined) {
            return res.status(400).json({
                message: 'Name, address, latitude, and longitude are required'
            });
        }

        // Validate coordinates
        if (latitude < -90 || latitude > 90) {
            return res.status(400).json({
                message: 'Latitude must be between -90 and 90'
            });
        }

        if (longitude < -180 || longitude > 180) {
            return res.status(400).json({
                message: 'Longitude must be between -180 and 180'
            });
        }

        // Validate email format if provided
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: 'Invalid email format'
            });
        }

        // Check if branch with same name already exists
        const existingBranch = await Branch.findOne({
            name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
        });

        if (existingBranch) {
            return res.status(400).json({
                message: 'Branch with this name already exists'
            });
        }

        // Create new branch
        const branch = new Branch({
            name: name.trim(),
            address: address.trim(),
            phone: phone?.trim(),
            email: email?.trim(),
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude)
        });

        await branch.save();

        res.status(201).json({
            message: 'Branch created successfully',
            branch
        });
    } catch (error) {
        console.error('Error creating branch:', error);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                message: 'Validation error',
                errors
            });
        }

        res.status(500).json({
            message: 'Failed to create branch',
            error: error.message
        });
    }
};

const addResult = async (req, res) => {

};

module.exports = { createAnalysis, createBranch, addResult };
