const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Budget = require('./modals/Budget');
const Expense = require('./modals/Expense');
const path = require('path');

const app = express();
connectDB();
app.use(express.static('public'));


app.use(express.urlencoded(
    { extended: false 

    }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

app.get('/', async (req, res) => {
    const bdData = await Budget.findOne();
    const expenses = await Expense.find();

    const totalBudget = bdData ? bdData.amount : 0;
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const budgetLeft = totalBudget - totalExpenses;

    res.render('MainBudget', {
        totalBudget,
        totalExpenses,
        budgetLeft,
        expenses
    });
});

app.post('/addbgb', async (req, res) => {
    const existing = await Budget.findOne();
    const amount = parseFloat(req.body.budget);

    if (existing) {
        existing.amount = amount;
        await existing.save();
    } else {
        await Budget.create({ amount });
    }
    res.redirect('/');
});

app.post('/addexp', async (req, res) => {
    const { title, amount } = req.body;
    await Expense.create({ title, amount: parseFloat(amount) });
    res.redirect('/');
});


app.post('/reset', async (req, res) => {
    await Budget.deleteMany();
    await Expense.deleteMany();
    res.redirect('/');
});


app.post('/deleteexp/:id', async (req, res) => {
    await Expense.findByIdAndDelete(req.params.id);
    res.redirect('/');
});


const PORT = 3000;
app.listen(PORT, () =>{


    console.log("server at :" + PORT);
} );
