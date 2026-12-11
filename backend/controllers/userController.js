const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { MongoClient } = require("mongodb");
const dotenv = require("dotenv");
var ObjectId = require("mongodb").ObjectId;
dotenv.config();

const uri = process.env.MONGODB_URI;

async function connectClient() {
    if (!client) {
        client = new MongoClient(uri);
        await client.connect();
        console.log("MongoDB connected!");
    }
}

let client;


async function signup(req, res) {
        // Check request body
        const { username, password, email } = req.body || {};
        try {
        // Connect to MongoDB
        await connectClient();

        const db = client.db("CollabTree");
        const userCollection = db.collection("users");

        // Check if user already exists
        const user = await userCollection.findOne({ username });
         if (user) {
            return res.status(400).json({
                message: "User already exists!"
            });
        }
         // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const newUser = {
            username,
            password: hashedPassword,
            email,
            repositories: [],
            followedUsers: [],
            starRepos: []
        };
        // Insert user
        const result = await userCollection.insertOne(newUser);
 // Create JWT
        const token = jwt.sign(
            {id: result.insertedId},
            process.env.JWT_SECRET_KEY,
            {expiresIn: "1h"}
        );
        res.json({ token, userId: result.insertId});
        } catch (err) {
            console.error("Error during signup :",err.message);
            res.status(500).send("Server error");
        }
    }

async function login(req, res) {
    const {email, password }= req.body;
    try{
        await connectClient();
        const db = client.db("CollabTree");
        const userCollection = db.collection("users");

        const user = await userCollection.findOne({ email });
         if (!user) {
            return res.status(400).json({
                message: "Invalid Credentials!"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({message:"Invalid Credentials!"})
        }

        const token = jwt.sign({id:user._id}, process.env.JWT_SECRET_KEY, {expiresIn:"1h"});
        res.json({token, userId:user._id});
    } catch(err){
        console.error("Error during login:", err.message);
        res.status(500).send("Server error!");
    }
};


async function getAllUsers(req, res){
  try{
    await connectClient();
        const db = client.db("CollabTree");
        const userCollection = db.collection("users");

        const users = await userCollection.find({}).toArray();
        res.json(users);
  }catch(err){
        console.error("Error during fetching:", err.message);
        res.status(500).send("Server error!");
    }
 };

// async function getUserProfile(req, res){
//     const currentID = req.params.id;

//     try{
//         await connectClient();
//         const db = client.db("CollabTree");
//         const userCollection = db.collection("users");

//         const user = await userCollection.findOne({
//            _id: new ObjectId(currentID),
//         });

//          if (!user) {
//             return res.status(400).json({
//                 message: "User not found!"
//             });
//         }
//         res.send(user);
//     }catch(err){
//         console.error("Error during fetching:", err.message);
//         res.status(500).send("Server error!");
//     }
// };

async function getUserProfile(req, res) {
    const currentID = req.params.id;

    try {
        if (!ObjectId.isValid(currentID)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        await connectClient();

        const db = client.db("CollabTree");
        const userCollection = db.collection("users");

        const user = await userCollection.findOne(
            { _id: new ObjectId(currentID) },
            { projection: { password: 0 } }
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        res.status(200).json(user);

    } catch (err) {
        console.error("Error during fetching:", err.message);

        res.status(500).json({
            message: "Server error!"
        });
    }
}

async function updateUserProfile (req, res){
    const currentID = req.params.id;
    const {email, password} = req.body;

    try{
        await connectClient();
        const db = client.db("CollabTree");
        const userCollection = db.collection("users");

        let updateFields = {email};
        if(password){
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            updateFields.password = hashedPassword;
        }

        const result = await userCollection.findOneAndUpdate({
            _id: new ObjectId(currentID),
        }, {$set: updateFields},
        { returnDocument: "after"}
    );
    if(!result.value){
         return res.status(400).json({
                 message: "User not found!"
             });
    }

    res.send(result.value);
    }catch (err) {
        console.error("Error during updating:", err.message);
        res.status(500).send("Server error!");
    }
};

async function deleteUserProfile(req, res){
    const currentID = req.params.id;
    try{
        await connectClient();
        const db = client.db("CollabTree");
        const userCollection = db.collection("users");

        const result = await userCollection.deleteOne({_id: new ObjectId(currentID),
        });
        if (result.deleteCount == 0){
            return res.status(404).json({ message: "User not found"});
        }

        res.json({message:"User Profile Deleted!"});
    }catch (err) {
        console.error("Error during updating:", err.message);
        res.status(500).send("Server error!");
    }
};

module.exports = {
    getAllUsers,
    signup,
    login,
    getUserProfile,
    updateUserProfile,
    deleteUserProfile
};
