const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();

app.use(express.json());

const notes = [
    {
        id: 1,
        text: "first note",
        checkboxes: [
            {
                id: 1,
                task: "clean house",
                status: "pending"
            }
        ]
    }
];

const users = [];

// test route
app.get("/", (req, res) => {
    res.send("server working");
});

// query route
app.get("/notes/query", (req, res) => {
    const hastext = req.query.hasText;

    console.log(hastext);

    const filtered = notes.filter((note) => {
        if (hastext) {
            return note.text != "";
        }

        return note.text == "";
    });

    res.status(200).json({
        success: true,
        data: filtered,
        error: null
    });
});

// get note by id
app.get("/notes/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const filteredNotes = notes.filter(
        (item) => item.id == id
    );

    res.status(200).json({
        success: true,
        data: filteredNotes,
        error: null
    });
});

// get all notes
app.get("/notes", (req, res) => {
    res.status(200).json({
        success: true,
        data: notes,
        error: null
    });
});

// add note
app.post("/notes", (req, res) => {
    const body = req.body;

    const { id, text, checkboxes } = body;

    notes.push({
        id,
        text,
        checkboxes
    });

    res.status(200).json({
        success: true,
        message: "note added successfully"
    });
});

// register user
app.post("/user/register", (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            res.status(400).json({
                success: false,
                error: "username or password is required"
            });

            return;
        }

        const existinguser = users.find(
            (user) => user.username == username
        );

        if (existinguser) {
            res.status(400).json({
                success: false,
                error: "user already exists"
            });

            return;
        }

        const hashedpassword = bcrypt.hashSync(password, 10);

        const newuser = {
            id: users.length + 1,
            username,
            password: hashedpassword
        };

        users.push(newuser);

        res.status(200).json({
            success: true,
            message: "user registered successfully",
            data: newuser
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message || "internal server error"
        });
    }
});

// login user
app.post("/user/login", (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            res.status(400).json({
                success: false,
                error: "username or password is required"
            });

            return;
        }

        const user = users.find(
            (user) => user.username == username
        );

        if (!user) {
            res.status(400).json({
                success: false,
                error: "invalid username or password"
            });

            return;
        }

        const isMatch = bcrypt.compareSync(
            password,
            user.password
        );

        if (!isMatch) {
            res.status(400).json({
                success: false,
                error: "invalid username or password"
            });

            return;
        }

        const token = jwt.sign(
            {
                id: user.id,
                username: user.username
            },
            "secret_key",
            {
                expiresIn: "1h"
            }
        );

        res.status(200).json({
            success: true,
            message: "user logged in successfully",
            data: {
                token
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message || "internal server error"
        });
    }
});

const authenticate = (req, res, next) => {
    const authheader = req.headers['authorization'];
    if (!authheader) {
        return res.status(401).json({
            success: false,
            error: " invalid token"
        });
    }

    const token = authheader.split(" ")[1];
    if (!token) {
        return res.status(401).json({
            success: false,
            error: "invalid token"
        });
    }

    jwt.verify(token, "secret_key", (err, decoded) => {
        if (err) {
            return res.status(401).json({   
                success: false,
                error: "invalid token"
            });
        }
        req.user = decoded;
        next();
    });
    try {
        const decoded = jwt.verify(token, "secret_key");
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            error: "invalid token"
        });
    }
};
 app.use(authenticate);
// server
app.listen(4001, () => {
    console.log(
        "server is running on http://localhost:4001"
    );
});