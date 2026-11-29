import incomeModel from "../models/incomeModel.js";
import XLSX from "xlsx";
import getDateRange from "../utils/dataFilter.js";
import { isValidObjectId } from "../utils/validation.js";
import { getCache, setCache, invalidateUserIncomeCache } from "../utils/cache.js";

export async function addIncome(req, res) {
    const userId = (req.user._id || req.user.id).toString();
    const { description, amount, date, category } = req.body;

    try {
        if (!description || !amount || !date || !category) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const newIncome = new incomeModel({
            userId,
            description,
            amount,
            date: new Date(date),
            category
        });
        await newIncome.save();

        // Invalidate income and dashboard cache for this user
        await invalidateUserIncomeCache(userId);

        res.json({
            success: true,
            message: "Income added successfully"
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


//to get income all
export async function getAllIncomes(req, res) {
    const userId = (req.user._id || req.user.id).toString();
    const cacheKey = `cache:user:${userId}:incomes`;

    try {
        const cachedIncomes = await getCache(cacheKey);
        if (cachedIncomes) {
            return res.json(cachedIncomes);
        }

        const income = await incomeModel.find({ userId }).sort({ date: -1 });

        // Cache for 5 minutes (300 seconds)
        await setCache(cacheKey, income, 300);

        res.json(income);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


// update an income
export async function updateIncome(req, res) {
    const { id } = req.params;
    const userId = (req.user._id || req.user.id).toString();
    const { description, amount, category, date } = req.body;

    if (!isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid income id"
        });
    }

    try {
        const updateData = {};
        if (description !== undefined) updateData.description = description;
        if (amount !== undefined) updateData.amount = Number(amount);
        if (category !== undefined) updateData.category = category;
        if (date !== undefined) updateData.date = new Date(date);

        const updatedIncome = await incomeModel.findOneAndUpdate(
            { _id: id, userId },
            updateData,
            { new: true }
        );
        if (!updatedIncome) {
            return res.status(404).json({
                success: false,
                message: "Income not found"
            });
        }

        // Invalidate income and dashboard cache for this user
        await invalidateUserIncomeCache(userId);

        res.json({
            success: true,
            message: "Income updated successfully.",
            data: updatedIncome
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

//to delete an income
export async function deleteIncome(req, res) {
    try {
        const { id } = req.params;
        const userId = (req.user._id || req.user.id).toString();
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid income id"
            });
        }
        const income = await incomeModel.findOneAndDelete({ _id: id, userId });
        if (!income) {
            return res.status(404).json({
                success: false,
                message: "Income not found"
            });
        }

        // Invalidate income and dashboard cache for this user
        await invalidateUserIncomeCache(userId);

        return res.json({
            success: true,
            message: "Income deleted successfully"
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
export async function downloadIncomeExcel(req, res) {
    const userId = (req.user._id || req.user.id).toString();
    try {
        const income = await incomeModel.find({ userId }).sort({ date: -1 }).lean();
        const plainData = income.map((inc) => ({
            Description: inc.description,
            Amount: inc.amount,
            Category: inc.category,
            Date: new Date(inc.date).toLocaleString(),
        })
        );

        const worksheet = XLSX.utils.json_to_sheet(plainData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "incomeModel");
        const buf = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
        res.setHeader("Content-Disposition", "attachment; filename=income_details.xlsx");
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


//to get income overview
export async function getIncomeOverview(req, res) {
    try {
        const userId = (req.user._id || req.user.id).toString();
        const { range = "monthly" } = req.query;
        const cacheKey = `cache:user:${userId}:income_overview:${range}`;

        const cachedOverview = await getCache(cacheKey);
        if (cachedOverview) {
            return res.json(cachedOverview);
        }

        const { start, end } = getDateRange(range);
        const incomes = await incomeModel.find({
            userId,
            date: { $gte: start, $lte: end },
        }).sort({ date: -1 });

        const totalIncome = incomes.reduce((acc, cur) => acc + Number(cur.amount || 0), 0);
        const averageIncome = incomes.length > 0 ? totalIncome / incomes.length : 0;
        const numberOfTransactions = incomes.length;
        const recentTransactions = incomes.slice(0, 9);

        const responsePayload = {
            success: true,
            message: "Income overview fetched successfully",
            data: {
                totalIncome,
                averageIncome,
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
