const express = require('express');
const mongoose = require('mongoose');
const Signup = require('./models/signup.model.js');
require('dotenv').config();

const app = express();
const PORT = 3000;

app.use(express.json());

//GET ALL USERS
app.get('/api/signup', async (req, res) => {
    try {
        const user = await Signup.find();

        if(user.length === 0){
            return res.status(404).json({ message: "No user found" });
        }

        return res.status(200).json({ user });
    } catch (error) {
        return res.status(500).json({ message: "error fetching data", error: error.message });
    }
});

//GET USER BY ID
app.get('/api/signup/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(404).json({ message: "User with this id do not exist" });
        }
    } catch(error){
        return res.status(404).json({ message: "User not found with this id" });
    }
});

//POST USER
app.post('/api/signup', async (req, res) => {
    const {name, email, username, password, gender} = req.body;

    //VALIDATING USER
    if(!name || !email || !username || !password || !gender){
        return res.status(400).json({ message: "All fields are required" });
    }

    //FOR PASSWORD LENGTH
    if(password.length < 6){
        return res.status(400).json({ message: "password lenght should be greater than 6" });
    }

    //FOR EXISTING USER
    const existingUser = await Signup.findOne({
        $or: [{ email }, { username }]
    });

    if(existingUser){
        return res.status(400).json({ message: "There already exist a user with this username or email" });
    }

    try {
        const newUser = new Signup({
            name, 
            email, 
            username, 
            password,
            gender
        });

        await newUser.save();
        res.status(201).json({ message: "User created", user: newUser });

    } catch (error) {
        if(error.name === 'ValidationError'){
            return res.status(400).json({ message: "Validation error", error: error.message });
        }

        return res.status(500).json({ message: "error creating user", error: error.message});
    }
});

mongoose.connect(process.env.MONGO_DB_URI)
    .then(() => {
        console.log("Connected to MongoDB");
    })

    .catch((error) => {
        console.log("Error connecting to MongoDB", error.message);
    });

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});