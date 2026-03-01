import { Router } from 'express';
import userModel from '../models/userModel.js';
import { createHash, isValidPassword } from '../utils.js';
import jwt from 'jsonwebtoken';
import passport from 'passport';

const router = Router();

router.post('/register', async (req, res) => {
    const { first_name, last_name, email, age, password } = req.body;
    try {
        const exists = await userModel.findOne({ email });
        if (exists) return res.status(400).send({ status: "error", error: "User already exists" });

        const user = {
            first_name,
            last_name,
            email,
            age,
            password: createHash(password)
        };

        const result = await userModel.create(user);
        res.send({ status: "success", message: "User registered", payload: result._id });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await userModel.findOne({ email });
        if (!user) return res.status(401).send({ status: "error", error: "Invalid credentials" });

        if (!isValidPassword(user, password)) return res.status(401).send({ status: "error", error: "Invalid credentials" });

        const token = jwt.sign({ 
            id: user._id, 
            email: user.email, 
            role: user.role,
            first_name: user.first_name,
            last_name: user.last_name
        }, 'S3cr3t0_Qu3_N0_S3_D3b3_C0mp4rt1r', { expiresIn: '24h' });

        res.cookie('coderCookieToken', token, {
            maxAge: 60 * 60 * 1000 * 24,
            httpOnly: true
        }).send({ status: "success", message: "Logged in" });

    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.get('/current', passport.authenticate('jwt', { session: false }), (req, res) => {
    res.send({ status: "success", payload: req.user });
});

export default router;