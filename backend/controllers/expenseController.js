import expenseModel from "../models/expenseModel.js";
import getDateRange from "../utils/dataFilter.js";
import XLSX from "xlsx";
import { isValidObjectId } from "../utils/validation.js";
import { getCache, setCache, invalidateUserExpenseCache } from "../utils/cache.js";

//add expense
export async function addExpense(req, res) {
    const userId = (req.user._id || req.user.id).toString();
    const { description, amount, date, category } = req.body;

    try {
        if (!description || !amount || !date || !category) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const newExpense = new expenseModel({
            userId,
            description,
            amount,
            date: new Date(date),
            category
        });
        await newExpense.save();

        // Invalidate expense and dashboard cache for this user
        await invalidateUserExpenseCache(userId);

        res.json({
            success: true,
            message: "Expense added successfully"
        });

    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


//to get expense all
export async function getAllExpenses(req, res) {
    const userId = (req.user._id || req.user.id).toString();
    const cacheKey = `cache:user:${userId}:expenses`;

    try {
        const cachedExpenses = await getCache(cacheKey);
        if (cachedExpenses) {
            return res.json(cachedExpenses);
        }

        const expenses = await expenseModel.find({ userId }).sort({ date: -1 });

        // Cache for 5 minutes (300 seconds)
        await setCache(cacheKey, expenses, 300);

        res.json(expenses);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// update an expense
export async function updateExpense(req, res) {
    const { id } = req.params;
    const userId = (req.user._id || req.user.id).toString();
    const { description, amount, category, date } = req.body;

    if (!isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid expense id"
        });
    }

    try {
        const updateData = {};
        if (description !== undefined) updateData.description = description;
        if (amount !== undefined) updateData.amount = Number(amount);
        if (category !== undefined) updateData.category = category;
        if (date !== undefined) updateData.date = new Date(date);

        const updatedExpense = await expenseModel.findOneAndUpdate(
            { _id: id, userId },
            updateData,
            { new: true }
        );
        if (!updatedExpense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }

        // Invalidate expense and dashboard cache for this user
        await invalidateUserExpenseCache(userId);

        res.json({
            success: true,
            message: "Expense updated successfully.",
            data: updatedExpense
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

//to delete an expense
export async function deleteExpense(req, res) {
    const id = req.params.id;
    const userId = (req.user._id || req.user.id).toString();
    if (!isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid expense id"
        });
    }
    try {
        const expense = await expenseModel.findOneAndDelete({ _id: id, userId });
        if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }

        // Invalidate expense and dashboard cache for this user
        await invalidateUserExpenseCache(userId);

        return res.json({
            success: true,
            message: "Expense deleted successfully"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


//to download the data in an excel file 
export async function downloadExpenseExcel(req, res) {
    const userId = (req.user._id || req.user.id).toString();
    try {
        const expenses = await expenseModel.find({ userId }).sort({ date: -1 }).lean();
        const plainData = expenses.map((exp) => ({
            Description: exp.description,
            Amount: exp.amount,
            Category: exp.category,
            Date: new Date(exp.date).toLocaleString(),
        })
        );

        const worksheet = XLSX.utils.json_to_sheet(plainData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "expenseModel");
        const buf = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
        res.setHeader("Content-Disposition", "attachment; filename=expense_details.xlsx");
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.send(Buffer.from(buf));
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }

}


//to get expense overview
export async function getExpenseOverview(req, res) {
    try {
        const userId = (req.user._id || req.user.id).toString();
        const { range = "monthly" } = req.query;
        const cacheKey = `cache:user:${userId}:expense_overview:${range}`;

        const cachedOverview = await getCache(cacheKey);
        if (cachedOverview) {
            return res.json(cachedOverview);
        }

        const { start, end } = getDateRange(range);
        const expense = await expenseModel.find({
            userId,
            date: { $gte: start, $lte: end },
        }).sort({ date: -1 });

        const totalExpense = expense.reduce((acc, cur) => acc + Number(cur.amount || 0), 0);
        const averageExpense = expense.length > 0 ? totalExpense / expense.length : 0;
        const numberOfTransactions = expense.length;
        const recentTransactions = expense.slice(0, 5);

        const responsePayload = {
            success: true,
            message: "Expense overview fetched successfully",
            data: {
                totalExpense,
                averageExpense,
                numberOfTransactions,
                recentTransactions,
                range
            }
        };

        // Cache overview for 5 minutes
        await setCache(cacheKey, responsePayload, 300);

        res.json(responsePayload);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}
