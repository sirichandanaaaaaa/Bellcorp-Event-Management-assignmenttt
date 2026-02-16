const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Event = require('./models/Event');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected for Seeding'))
    .catch(err => console.log(err));

const seedEvents = async () => {
    try {
        await Event.deleteMany({});

        let organizer = await User.findOne({ email: 'admin@bellcorp.com' });
        if (!organizer) {
            const bcrypt = require('bcryptjs');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            organizer = await User.create({
                name: 'Admin User',
                email: 'admin@bellcorp.com',
                password: hashedPassword,
            });
        }

        const events = [];
        const categories = ['Music', 'Tech', 'Workshop', 'Health', 'Business'];
        const locations = ['New York', 'San Francisco', 'London', 'Berlin', 'Tokyo'];

        for (let i = 1; i <= 20; i++) {
            const randomCategory = categories[Math.floor(Math.random() * categories.length)];
            const randomLocation = locations[Math.floor(Math.random() * locations.length)];
            const date = new Date();
            date.setDate(date.getDate() + (Math.random() > 0.5 ? i : -i)); // Mix of past and future

            events.push({
                name: `Awesome ${randomCategory} Event ${i}`,
                description: `Join us for an amazing ${randomCategory} experience in ${randomLocation}. This is a description for event ${i}.`,
                date: date,
                location: randomLocation,
                capacity: Math.floor(Math.random() * 100) + 20,
                category: randomCategory,
                organizer: organizer._id,
            });
        }

        await Event.insertMany(events);
        console.log('Events Seeded Successfully!');
        process.exit();
    } catch (error) {
        console.error('Seeding Error:', error);
        process.exit(1);
    }
};

seedEvents();
