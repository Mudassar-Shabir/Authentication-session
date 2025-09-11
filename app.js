const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');

const app = express();

const users = []; // in-memory user storage


app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
    secret: 'secret-key', // change this in production
    resave: false,
    saveUninitialized: true
}));


app.set('view engine', 'ejs');


app.get('/', (req, res) => {
    res.render('home');
});

app.get('/register', (req, res) => {
    res.render('register');
});

app.post('/register', async (req, res) => {
    const { username, password } = req.body;

    // check if user already exists
    const existingUser = users.find(user => user.username === username);
    if (existingUser) {
        return res.send('User already exists. <a href="/register">Try again</a>');
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // save user
    users.push({ username, password: hashedPassword });

    console.log('Users:', users); // debug

    // redirect to login
    res.redirect('/login');
});


app.get('/login', (req, res) => {
    res.render('login');
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    // 1. Find user
    const user = users.find(u => u.username === username);

    if (!user) {
        return res.send('User not found. <a href="/login">Try again</a>');
    }

    // 2. Compare passwords
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
        return res.send('Incorrect password. <a href="/login">Try again</a>');
    }

    // 3. Create session
    req.session.user = user;

    // 4. Redirect to dashboard
    res.redirect('/dashboard');
});


function isAuthenticated(req, res, next) {
    if (req.session.user) {
        next(); // allow access
    } else {
        res.redirect('/login'); // not logged in
    }
}

app.get('/dashboard', isAuthenticated, (req, res) => {
    res.render('dashboard', { user: req.session.user });
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});


app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});


